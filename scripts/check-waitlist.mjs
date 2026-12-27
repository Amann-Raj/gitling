// Read-only check. No signup, message send or logging of credentials.
import { cloudConfig, database } from "../server/waitlist.ts";
const required = ["SUPABASE_URL"];
if (process.env.RESEND_API_KEY?.trim() || process.env.WAITLIST_FROM?.trim())
  required.push("RESEND_API_KEY", "WAITLIST_FROM");
if (!process.env.SUPABASE_SERVICE_ROLE_KEY)
  required.push("SUPABASE_SECRET_KEY");
const missing = required.filter((k) => !process.env[k]?.trim());
if (missing.length) {
  console.error("Missing server variables:", missing.join(", "));
  process.exitCode = 1;
} else {
  try {
    const cfg = cloudConfig();
    if (
      !cfg ||
      (cfg.delivery !== "off" && !cfg.resend.startsWith("re_")) ||
      (cfg.delivery === "live" &&
        (!(process.env.CRON_SECRET?.length >= 32) ||
          [cfg.key, cfg.resend].includes(process.env.CRON_SECRET)))
    )
      throw Error();
    const result = await database(
      cfg,
      "waitlist?select=welcome_id,welcome_attempts,welcome_next_at,welcome_accepted_at,resend_id,welcome_error&limit=1",
      { method: "HEAD", headers: { Prefer: "count=exact" } },
    );
    if (!result.headers.get("content-range")?.match(/\/(\d+)$/)) throw Error();
    console.log(
      "Supabase waitlist columns and count are accessible. No email was sent.",
    );
    console.log(
      {
        off: "Signup-only mode. Welcome emails and retries are disabled.",
        test: "Test mode. Only the configured test address can receive a welcome. Retries are disabled.",
        live: "Resend and worker settings are present. Verify the sender and scheduled job separately.",
      }[cfg.delivery],
    );
  } catch {
    console.error(
      "Check server configuration, Supabase permissions and supabase.sql. No secrets were printed.",
    );
    process.exitCode = 1;
  }
}
