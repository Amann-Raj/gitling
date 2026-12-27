// Run with npm test on Node 24.
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, writeFile, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { GET, POST } from "../app/api/waitlist/route.ts";

// This test file runs in an isolated process. Never write to a configured list.
for (const name of [
  "VERCEL",
  "SUPABASE_URL",
  "SUPABASE_SERVICE_ROLE_KEY",
  "SUPABASE_SECRET_KEY",
  "WAITLIST_MODE",
  "WAITLIST_FROM",
  "WAITLIST_TEST_EMAIL",
  "WAITLIST_IP_HEADER",
  "RESEND_API_KEY",
])
  delete process.env[name];

async function expectCount(expected) {
  const response = await GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { count: expected });
}

function signup(email) {
  return POST(
    new Request("http://localhost/api/waitlist", {
      method: "POST",
      headers: { "content-type": "application/json" },
      // Legacy clients may still submit a referral field. It must be ignored.
      body: JSON.stringify({
        email,
        pet: "Pip",
        ref: "ab13dd15-4d75-4c51-9389-bfad4481d92f",
      }),
    }),
  );
}

test("count includes only committed, distinct signups", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "gitling-count-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const dir = join(root, "list");
  process.env.WAITLIST_DIR = dir;
  await expectCount(0);
  assert.equal((await signup("invalid")).status, 400);
  await expectCount(0);
  const results = await Promise.all(
    [
      "fox@example.invalid",
      " FOX@example.invalid ",
      "cat@example.invalid",
      "panda@example.invalid",
    ].map(signup),
  );
  for (const res of results) assert.equal(res.status, 200);
  const receipts = await Promise.all(results.map((r) => r.json()));
  for (const receipt of receipts) {
    assert.deepEqual(Object.keys(receipt), ["serial"]);
    assert.match(receipt.serial, /^[A-F0-9]{12}$/);
  }
  for (const file of await readdir(dir)) {
    const row = JSON.parse(await readFile(join(dir, file), "utf8"));
    assert.deepEqual(Object.keys(row).sort(), ["created_at", "email", "pet"]);
  }
  await writeFile(join(dir, "unrelated.json"), "{}");
  await writeFile(join(dir, "unpublished.tmp"), "{}");
  await expectCount(3);
  process.env.WAITLIST_DIR = join(dir, "unrelated.json");
  assert.equal((await GET()).status, 503);
});

test("Supabase counts are exact, aggregate-only and fail closed", async (t) => {
  process.env.SUPABASE_URL = "https://example.invalid";
  assert.equal((await GET()).status, 503);
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only";
  process.env.RESEND_API_KEY = "re_test";
  process.env.WAITLIST_FROM = "Gitling <team@example.invalid>";
  let range = "*/0";
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(
      url,
      "https://example.invalid/rest/v1/waitlist?select=created_at&limit=1",
    );
    assert.equal(init.method, "HEAD");
    assert.equal(init.headers.get("prefer"), "count=exact");
    assert.equal(init.headers.get("authorization"), "Bearer test-only");
    assert.equal(init.cache, "no-store");
    return new Response(null, { headers: { "content-range": range } });
  });
  await expectCount(0);
  range = "0-0/12345";
  await expectCount(12345);
  range = "0-0/*";
  assert.equal((await GET()).status, 503);
});

test("Supabase receives only the signup fields", async (t) => {
  process.env.SUPABASE_URL = "https://example.invalid";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only";
  process.env.RESEND_API_KEY = "re_test";
  process.env.WAITLIST_FROM = "Gitling <team@example.invalid>";
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(init.method, "POST");
    const row = JSON.parse(init.body);
    assert.deepEqual(row, {
      p_email: "cat@example.invalid",
      p_pet: "Pip",
      p_bucket: null,
    });
    return Response.json({ status: "duplicate" });
  });
  const result = await signup("cat@example.invalid");
  assert.equal(result.status, 200);
  assert.deepEqual(Object.keys(await result.json()), ["serial"]);
});
