-- Optional Supabase Cron scheduler for pending welcome emails.
-- First enable pg_cron and pg_net and add two secrets in Vault per README.md.
do $$
begin
  if not exists(select 1 from vault.decrypted_secrets where name='gitling_site_url' and decrypted_secret ~ '^https://[^/]+/?$')
     or not exists(select 1 from vault.decrypted_secrets where name='gitling_cron_secret' and length(decrypted_secret)>=32) then
    raise exception 'Configure gitling_site_url and gitling_cron_secret in Vault first';
  end if;
end $$;

select cron.schedule('gitling-retry-welcomes','*/5 * * * *',$job$
  select net.http_post(
    url := rtrim((select decrypted_secret from vault.decrypted_secrets where name='gitling_site_url'),'/') || '/api/waitlist/retry',
    headers := jsonb_build_object('Content-Type','application/json',
      'Authorization','Bearer '||(select decrypted_secret from vault.decrypted_secrets where name='gitling_cron_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 70000
  ) where exists(select 1 from public.waitlist where welcome_next_at <= now());
$job$);
