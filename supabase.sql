begin;
create table if not exists public.waitlist (
  email text primary key,
  pet text not null check (pet in ('Pip','Byte','Mochi')),
  created_at timestamptz not null default now()
);
-- Allow older installations to keep historical records without requiring
-- the obsolete column on new signups.
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'waitlist' and column_name = 'code'
  ) then
    alter table public.waitlist alter column code drop not null;
  end if;
end $$;
alter table public.waitlist enable row level security;
revoke all on public.waitlist from public, anon, authenticated;
grant select, insert, update on public.waitlist to service_role;

-- Existing signups have no job ID and are never enrolled retroactively.
alter table public.waitlist
  add column if not exists welcome_id uuid,
  add column if not exists welcome_attempts integer not null default 0,
  add column if not exists welcome_next_at timestamptz,
  add column if not exists welcome_accepted_at timestamptz,
  add column if not exists resend_id text,
  add column if not exists welcome_error text;
create unique index if not exists waitlist_welcome_id on public.waitlist(welcome_id);
create index if not exists waitlist_due on public.waitlist(welcome_next_at)
  where welcome_next_at is not null;

create table if not exists public.gitling_limits (
  bucket text primary key,
  started_at timestamptz not null,
  hits integer not null
);
alter table public.gitling_limits enable row level security;
revoke all on public.gitling_limits from public, anon, authenticated;
grant select,insert,update,delete on public.gitling_limits to service_role;

-- A new row reserves the first delivery. Even if the caller disconnects,
-- the retry worker can reclaim it after two minutes.
create or replace function public.gitling_join(p_email text, p_pet text, p_bucket text)
returns jsonb language plpgsql security invoker set search_path = ''
as $$
declare
  job_id uuid;
  requests integer;
begin
  if p_bucket is not null then
    delete from public.gitling_limits where started_at < now() - interval '10 minutes';
    insert into public.gitling_limits as limits (bucket,started_at,hits)
    values (p_bucket,now(),1)
    on conflict(bucket) do update set hits=limits.hits+1
    returning hits into requests;
    if requests > 10 then return jsonb_build_object('status','limited'); end if;
  end if;
  insert into public.waitlist (email,pet,welcome_id,welcome_attempts,welcome_next_at)
    values (lower(trim(p_email)),p_pet,gen_random_uuid(),1,now()+interval '2 minutes')
    on conflict(email) do nothing
    returning welcome_id into job_id;
  if job_id is null then return jsonb_build_object('status','duplicate'); end if;
  return jsonb_build_object('status','new','id',job_id);
end $$;

create or replace function public.gitling_claim_welcomes()
returns table (id uuid, recipient text, companion text, attempt integer)
language plpgsql security invoker set search_path = ''
as $$
begin
  -- Stop before the Resend idempotency window expires, including after downtime.
  update public.waitlist w
    set welcome_next_at=null, welcome_error=coalesce(w.welcome_error,'retry_window_closed')
    where w.welcome_next_at <= now() and
      (w.created_at <= now()-interval '23 hours' or w.welcome_attempts >= 6);
  return query
    with due as (
      select w.welcome_id from public.waitlist w
      where w.welcome_id is not null and w.welcome_accepted_at is null
        and w.welcome_next_at <= now() and w.welcome_attempts < 6
        and w.created_at > now()-interval '23 hours'
      order by w.welcome_next_at limit 5 for update skip locked
    )
    update public.waitlist w
      set welcome_attempts=w.welcome_attempts+1,
          welcome_next_at=now() + make_interval(mins =>
            (array[5,15,60,180,360])[w.welcome_attempts])
      from due where w.welcome_id=due.welcome_id
      returning w.welcome_id,w.email,w.pet,w.welcome_attempts;
end $$;

revoke execute on function public.gitling_join(text,text,text),
  public.gitling_claim_welcomes() from public,anon,authenticated;
grant execute on function public.gitling_join(text,text,text),
  public.gitling_claim_welcomes() to service_role;
notify pgrst, 'reload schema';
commit;
