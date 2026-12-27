import { timingSafeEqual } from "node:crypto";
import { retryWelcomes } from "../../../../server/waitlist";

export const runtime = "nodejs";
export const maxDuration = 75;
export async function POST(req: Request) {
  const secret = process.env.CRON_SECRET;
  const actual = Buffer.from(req.headers.get("authorization") || "");
  const expected = Buffer.from("Bearer " + secret);
  if (
    !secret ||
    secret.length < 32 ||
    actual.length !== expected.length ||
    !timingSafeEqual(actual, expected)
  ) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return Response.json(await retryWelcomes(), {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ error: "Retry unavailable" }, { status: 503 });
  }
}
