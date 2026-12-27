import { createHmac } from "node:crypto";
import { isIP } from "node:net";
import { isCompanion, welcomeEmail, type Companion } from "./welcome";

export function cloudConfig() {
  const base = process.env.SUPABASE_URL?.trim();
  const key = (
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY
  )?.trim();
  const resend = process.env.RESEND_API_KEY?.trim();
  const from = process.env.WAITLIST_FROM?.trim();
  const testSender = /@resend\.dev>?$/i.test(from || "");
  const testEmail = process.env.WAITLIST_TEST_EMAIL?.trim().toLowerCase();
  if (
    !base &&
    !key &&
    !resend &&
    !from &&
    !process.env.VERCEL &&
    process.env.WAITLIST_MODE !== "production"
  )
    return null;
  if (
    !base ||
    !key ||
    key.startsWith("sb_publishable_") ||
    Boolean(resend) !== Boolean(from) ||
    (from && (/[\r\n]/.test(from) || !from.includes("@")))
  )
    throw Error("Incomplete waitlist configuration");
  const url = new URL(base);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw Error("Invalid Supabase URL");
  const delivery =
    !from || (testSender && !testEmail) ? "off" : testSender ? "test" : "live";
  return {
    api: url.origin + "/rest/v1/",
    key,
    resend,
    from,
    delivery,
    testEmail,
  };
}
type Config = NonNullable<ReturnType<typeof cloudConfig>>;
export async function database(cfg: Config, path: string, init: RequestInit) {
  const headers = new Headers(init.headers);
  headers.set("apikey", cfg.key);
  if (!cfg.key.startsWith("sb_secret_"))
    headers.set("Authorization", "Bearer " + cfg.key);
  if (init.body) headers.set("Content-Type", "application/json");
  const res = await fetch(cfg.api + path, {
    ...init,
    headers,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) throw Error("Waitlist database request failed");
  return res;
}

function bucket(req: Request, key: string) {
  // Only trust an ingress header that the deployment overwrites on every request.
  const header = process.env.VERCEL
    ? "x-vercel-forwarded-for"
    : process.env.WAITLIST_IP_HEADER;
  if (!header) return null;
  const ip = req.headers.get(header)?.split(",")[0].trim();
  if (!ip || !isIP(ip)) throw Error("Missing trusted client IP");
  return createHmac("sha256", key)
    .update("waitlist-limit/" + ip)
    .digest("hex");
}

type Job = {
  id: string;
  recipient: string;
  companion: Companion;
  attempt: number;
};
function canSend(cfg: Config, recipient: string) {
  return (
    cfg.delivery === "live" ||
    (cfg.delivery === "test" && recipient === cfg.testEmail)
  );
}
async function deliver(cfg: Config, job: Job) {
  const { id, recipient, companion, attempt } = job;
  if (!canSend(cfg, recipient)) return false;
  if (!isCompanion(companion) || !id || !recipient)
    throw Error("Invalid welcome job");
  let accepted: string | undefined;
  let error = "resend_network";
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      redirect: "error",
      headers: {
        Authorization: "Bearer " + cfg.resend,
        "Content-Type": "application/json",
        "Idempotency-Key": "gitling-welcome/" + id,
      },
      body: JSON.stringify({
        from: cfg.from,
        to: [recipient],
        ...welcomeEmail(companion),
      }),
      signal: AbortSignal.timeout(6000),
    });
    error = "resend_http_" + res.status;
    if (res.ok) {
      const data = await res.json();
      if (typeof data?.id === "string" && data.id) accepted = data.id;
      else error = "resend_invalid_receipt";
    }
  } catch {
    /* The reservation already has a retry time. */
  }
  // Never log provider bodies, addresses or developer keys.
  if (!accepted)
    console.warn("Gitling welcome pending", error, "attempt", attempt);
  try {
    // A late worker cannot overwrite another attempt.
    await database(
      cfg,
      "waitlist?welcome_id=eq." +
        encodeURIComponent(id) +
        "&welcome_attempts=eq." +
        attempt,
      {
        method: "PATCH",
        body: JSON.stringify(
          accepted
            ? {
                welcome_next_at: null,
                welcome_error: null,
                resend_id: accepted,
                welcome_accepted_at: new Date().toISOString(),
              }
            : {
                welcome_error: error,
                ...(attempt >= 6 ? { welcome_next_at: null } : {}),
              },
        ),
      },
    );
  } catch {
    console.warn("Gitling welcome status update failed");
  }
  return Boolean(accepted);
}

export async function enroll(
  cfg: Config,
  req: Request,
  email: string,
  pet: Companion,
) {
  const result = await database(cfg, "rpc/gitling_join", {
    method: "POST",
    body: JSON.stringify({
      p_email: email,
      p_pet: pet,
      p_bucket: bucket(req, cfg.key),
    }),
  });
  const row = await result.json();
  if (row?.status === "limited" || row?.status === "duplicate")
    return row.status;
  if (row?.status !== "new" || !row.id) throw Error("Invalid signup receipt");
  if (!canSend(cfg, email)) {
    // The installed RPC reserves a welcome while enforcing rate limits.
    // Release just this new reservation, never an existing subscriber's job.
    try {
      await database(
        cfg,
        "waitlist?welcome_id=eq." +
          encodeURIComponent(row.id) +
          "&welcome_attempts=eq.1",
        {
          method: "PATCH",
          body: JSON.stringify({
            welcome_id: null,
            welcome_attempts: 0,
            welcome_next_at: null,
          }),
        },
      );
    } catch {
      // Signup is committed. The worker never claims jobs without a live sender.
      console.warn(
        "Gitling signup saved but welcome reservation cleanup failed",
      );
    }
    return "new";
  }
  await deliver(cfg, {
    id: row.id,
    recipient: email,
    companion: pet,
    attempt: 1,
  });
  return "new";
}

export async function retryWelcomes() {
  const cfg = cloudConfig();
  if (!cfg) throw Error("No cloud configuration");
  if (cfg.delivery !== "live") return { attempted: 0, accepted: 0 };
  const res = await database(cfg, "rpc/gitling_claim_welcomes", {
    method: "POST",
    body: "{}",
  });
  const jobs: Job[] = await res.json();
  let accepted = 0;
  for (const job of jobs) {
    if (await deliver(cfg, job)) accepted++;
    // Space out queued messages during recovery from an outage.
    if (job !== jobs.at(-1))
      await new Promise((resolve) => setTimeout(resolve, 550));
  }
  return { attempted: jobs.length, accepted };
}
