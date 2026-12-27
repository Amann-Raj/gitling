import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { POST, GET } from "../app/api/waitlist/route.ts";
import { POST as retry } from "../app/api/waitlist/retry/route.ts";
import { welcomeEmail } from "../server/welcome.ts";

const sql = await readFile(new URL("../supabase.sql", import.meta.url), "utf8");
const base = "https://example.invalid/rest/v1/";
const secret = "test-worker-secret".repeat(3);
delete process.env.VERCEL;
delete process.env.SUPABASE_SERVICE_ROLE_KEY;
delete process.env.WAITLIST_TEST_EMAIL;
Object.assign(process.env, {
  SUPABASE_URL: "https://example.invalid",
  SUPABASE_SECRET_KEY: "sb_secret_test",
  RESEND_API_KEY: "re_test",
  WAITLIST_FROM: "Gitling <team@example.invalid>",
  CRON_SECRET: secret,
  WAITLIST_IP_HEADER: "x-test-ip",
  WAITLIST_MODE: "production",
});
function request(email, pet = "Mochi", website = "") {
  return new Request("https://example.invalid/api/waitlist", {
    method: "POST",
    headers: { "content-type": "application/json", "x-test-ip": "192.0.2.1" },
    body: JSON.stringify({ email, pet, website }),
  });
}
function runWorker(token = secret) {
  return retry(
    new Request("https://example.invalid/api/waitlist/retry", {
      method: "POST",
      headers: { authorization: "Bearer " + token },
    }),
  );
}
test("setup works on an empty database and prevents browser roles from calling RPCs", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls;",
  );
  await db.exec(sql);
  await db.exec(sql);
  for (const role of ["anon", "authenticated"]) {
    await db.exec("set role " + role);
    await assert.rejects(
      db.query("select * from public.waitlist"),
      /permission denied/,
    );
    await assert.rejects(
      db.query("select public.gitling_join('a@b.co','Pip',null)"),
      /permission denied/,
    );
    await assert.rejects(
      db.query("select * from public.gitling_claim_welcomes()"),
      /permission denied/,
    );
    await db.exec("reset role");
  }
  await db.exec("set role service_role");
  for (let i = 0; i < 11; i++) {
    const result = await db.query(
      "select public.gitling_join('hello@example.invalid','Byte','bucket') as job",
    );
    assert.equal(
      result.rows[0].job.status,
      i === 0 ? "new" : i === 10 ? "limited" : "duplicate",
    );
  }
});
test("real SQL, simulated PostgREST and Resend, no external requests", async (t) => {
  const db = new PGlite();
  t.after(() => db.close());
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
 create table public.waitlist(email text primary key,pet text not null,code uuid not null unique,ref uuid,created_at timestamptz default now());
 insert into public.waitlist(email,pet,code) values('prior@example.invalid','Pip',gen_random_uuid());`);
  await db.exec(sql);
  await db.exec("set role service_role");
  const messages = [],
    buckets = [];
  let accepted = false,
    dbDown = false;
  const calls = t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url === "https://api.resend.com/emails") {
      messages.push({
        body: JSON.parse(init.body),
        key: init.headers["Idempotency-Key"],
        auth: init.headers.Authorization,
      });
      return accepted
        ? Response.json({ id: "mock-message" })
        : new Response(null, { status: 429 });
    }
    if (dbDown) return new Response(null, { status: 503 });
    if (
      !url.startsWith(base) ||
      init.headers.get("apikey") !== "sb_secret_test" ||
      init.headers.has("authorization")
    )
      throw Error("Bad database request");
    const data = JSON.parse(init.body || "{}");
    if (url === base + "rpc/gitling_join") {
      buckets.push(data.p_bucket);
      return Response.json(
        (
          await db.query("select public.gitling_join($1,$2,$3) as job", [
            data.p_email,
            data.p_pet,
            data.p_bucket,
          ])
        ).rows[0].job,
      );
    }
    if (url === base + "rpc/gitling_claim_welcomes")
      return Response.json(
        (await db.query("select * from public.gitling_claim_welcomes()")).rows,
      );
    if (init.method === "PATCH") {
      const q = new URL(url).searchParams;
      const fields = Object.keys(data);
      if (
        fields.some(
          (key) =>
            ![
              "welcome_error",
              "welcome_attempts",
              "welcome_id",
              "resend_id",
              "welcome_next_at",
              "welcome_accepted_at",
            ].includes(key),
        )
      )
        throw Error("Unexpected field");
      const set = fields.map((key, i) => key + "=$" + (i + 3)).join(",");
      await db.query(
        "update public.waitlist set " +
          set +
          " where welcome_id=$1 and welcome_attempts=$2",
        [
          q.get("welcome_id").slice(3),
          q.get("welcome_attempts").slice(3),
          ...Object.values(data),
        ],
      );
      return new Response(null, { status: 204 });
    }
    if (init.method === "HEAD") {
      const count = (
        await db.query("select count(*) as n from public.waitlist")
      ).rows[0].n;
      return new Response(null, {
        headers: { "Content-Range": "0-0/" + count },
      });
    }
    throw Error("Unexpected request");
  });
  assert.equal((await runWorker("wrong")).status, 401);
  assert.equal(
    (await POST(request("junk@example.invalid", "Pip", "spam"))).status,
    400,
  );
  assert.equal(
    (await POST(request("a@example.invalid,b@example.invalid"))).status,
    400,
  );
  assert.equal(calls.mock.callCount(), 0);
  assert.equal((await POST(request("prior@example.invalid"))).status, 200);
  assert.equal(messages.length, 0);
  const response = await POST(request(" Panda@Example.invalid "));
  assert.equal(response.status, 200);
  assert.deepEqual(Object.keys(await response.json()), ["serial"]);
  assert.match(buckets[0], /^[a-f0-9]{64}$/);
  assert.equal(messages.length, 1);
  assert.deepEqual(messages[0].body.to, ["panda@example.invalid"]);
  assert.equal(messages[0].auth, "Bearer re_test");
  assert.match(messages[0].body.subject, /Mochi/);
  const state = async () =>
    (
      await db.query(
        "select * from public.waitlist where email='panda@example.invalid'",
      )
    ).rows[0];
  assert.equal((await state()).welcome_error, "resend_http_429");
  assert.deepEqual(await (await GET()).json(), { count: 2 });
  await POST(request("panda@example.invalid", "Byte"));
  assert.equal(messages.length, 1);
  assert.equal((await (await runWorker()).json()).attempted, 0);
  await db.exec(
    "update public.waitlist set welcome_next_at=now() where welcome_id is not null",
  );
  accepted = true;
  assert.deepEqual(await (await runWorker()).json(), {
    attempted: 1,
    accepted: 1,
  });
  assert.deepEqual(messages[0], messages[1]);
  assert.ok(messages[0].key.startsWith("gitling-welcome/"));
  const delivered = await state();
  assert.equal(delivered.resend_id, "mock-message");
  assert.equal(delivered.welcome_error, null);
  assert.equal(delivered.welcome_next_at, null);
  assert.ok(delivered.welcome_accepted_at);
  assert.equal((await (await runWorker()).json()).attempted, 0);
  await db.exec(
    "update public.waitlist set welcome_accepted_at=null, welcome_next_at=now(), created_at=now()-interval '25 hours' where welcome_id is not null",
  );
  assert.equal((await (await runWorker()).json()).attempted, 0);
  assert.equal((await state()).welcome_error, "retry_window_closed");
  const savedEnv = { ...process.env };
  try {
    delete process.env.RESEND_API_KEY;
    delete process.env.WAITLIST_FROM;
    delete process.env.CRON_SECRET;
    const signup = await POST(request("New@Example.invalid", "Byte"));
    assert.equal(signup.status, 200);
    assert.match((await signup.json()).serial, /^[A-F0-9]{12}$/);
    assert.equal(
      (await POST(request("new@example.invalid", "Pip"))).status,
      200,
    );
    assert.deepEqual(await (await GET()).json(), { count: 3 });
    assert.equal((await runWorker()).status, 401);
    process.env.CRON_SECRET = secret;
    process.env.RESEND_API_KEY = "re_test";
    process.env.WAITLIST_FROM = "Gitling <onboarding@resend.dev>";
    assert.equal((await POST(request("no-test@example.invalid"))).status, 200);
    process.env.WAITLIST_TEST_EMAIL = "Owner@example.invalid";
    assert.equal((await POST(request("other@example.invalid"))).status, 200);
    const unsent = await db.query(
      "select email,pet,welcome_id,welcome_attempts,welcome_next_at from public.waitlist where email in ('new@example.invalid','no-test@example.invalid','other@example.invalid')",
    );
    assert.equal(unsent.rows.length, 3);
    for (const row of unsent.rows) {
      assert.equal(row.welcome_id, null);
      assert.equal(row.welcome_attempts, 0);
      assert.equal(row.welcome_next_at, null);
      if (row.email === "new@example.invalid") assert.equal(row.pet, "Byte");
    }
    const beforeRetry = calls.mock.callCount();
    assert.deepEqual(await (await runWorker()).json(), {
      attempted: 0,
      accepted: 0,
    });
    assert.equal(calls.mock.callCount(), beforeRetry);
    assert.equal(messages.length, 2);
    assert.equal((await POST(request("owner@example.invalid"))).status, 200);
    assert.equal(messages.length, 3);
    assert.deepEqual(messages[2].body.to, ["owner@example.invalid"]);
  } finally {
    delete process.env.WAITLIST_TEST_EMAIL;
    Object.assign(process.env, savedEnv);
  }
  assert.equal((await (await runWorker()).json()).attempted, 0);
  dbDown = true;
  assert.equal(
    (await POST(request("unavailable@example.invalid"))).status,
    503,
  );
  assert.equal(messages.length, 3);
});
test("production rejects incomplete configuration, oversized requests and throttled signups", async (t) => {
  const calls = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ status: "limited" }),
  );
  const key = process.env.RESEND_API_KEY;
  delete process.env.RESEND_API_KEY;
  try {
    assert.equal((await POST(request("foo@example.invalid"))).status, 503);
    assert.equal((await GET()).status, 503);
  } finally {
    process.env.RESEND_API_KEY = key;
  }
  assert.equal(
    (await POST(request("x".repeat(3000) + "@example.invalid"))).status,
    400,
  );
  assert.equal(calls.mock.callCount(), 0);
  const limited = await POST(request("foo@example.invalid"));
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("retry-after"), "600");
  assert.equal(calls.mock.callCount(), 1);
});
test("all three messages include their inline PNG, fallback text and no tracking links", () => {
  for (const pet of ["Pip", "Byte", "Mochi"]) {
    const email = welcomeEmail(pet);
    assert.ok(email.text.includes(pet));
    assert.match(email.html, /cid:gitling-scene/);
    assert.doesNotMatch(email.html, /\?ref=|https?:/);
    assert.equal(email.attachments[0].content_id, "gitling-scene");
    assert.equal(
      Buffer.from(email.attachments[0].content, "base64")
        .subarray(1, 4)
        .toString(),
      "PNG",
    );
  }
});
