import { randomUUID, createHash } from "node:crypto";
import { mkdir, writeFile, unlink, link, readdir } from "node:fs/promises";
import path from "node:path";

import { cloudConfig, database, enroll } from "../../../server/waitlist";
import { isCompanion } from "../../../server/welcome";
export const runtime = "nodejs";
export const maxDuration = 30;

function previewDirectory(req?: Request) {
  const host =
    req?.headers.get("host")?.replace(/:\d+$/, "") ||
    (req ? new URL(req.url).hostname : "localhost");
  if (
    !process.env.WAITLIST_DIR &&
    !["localhost", "127.0.0.1", "[::1]"].includes(host)
  )
    throw Error("Local preview only");
  return path.resolve(process.env.WAITLIST_DIR || ".waitlist");
}

async function waitlistSize(req?: Request) {
  const cfg = cloudConfig();
  if (cfg) {
    const response = await database(cfg, "waitlist?select=created_at&limit=1", {
      method: "HEAD",
      headers: { Prefer: "count=exact" },
    });
    const total = response.headers.get("content-range")?.match(/\/(\d+)$/);
    if (!response.ok || !total || !Number.isSafeInteger(Number(total[1])))
      throw Error("Count unavailable");
    return Number(total[1]);
  }
  try {
    // POST atomically publishes one hash-named JSON file per normalized email.
    const records = await readdir(previewDirectory(req), {
      withFileTypes: true,
    });
    return records.filter(
      (entry) => entry.isFile() && /^[0-9a-f]{64}\.json$/.test(entry.name),
    ).length;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return 0;
    throw err;
  }
}

export async function GET(req?: Request) {
  const headers = { "Cache-Control": "no-store" };
  try {
    return Response.json({ count: await waitlistSize(req) }, { headers });
  } catch {
    return Response.json(
      { error: "Count unavailable" },
      { status: 503, headers },
    );
  }
}

async function readSignup(req: Request) {
  const reader = req.body?.getReader();
  if (!reader) return null;
  const buffer = new Uint8Array(2048);
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (size + value.byteLength > buffer.length) {
        await reader.cancel();
        return null;
      }
      buffer.set(value, size);
      size += value.byteLength;
    }
    return JSON.parse(new TextDecoder().decode(buffer.subarray(0, size)));
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export async function POST(req: Request) {
  const invalid = () =>
    Response.json({ error: "Invalid request" }, { status: 400 });
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    return invalid();
  if (Number(req.headers.get("content-length")) > 2048) return invalid();
  const body = await readSignup(req);
  if (body?.website) return invalid();
  if (typeof body?.email !== "string" || !isCompanion(body.pet))
    return invalid();
  const email = body.email.trim().toLowerCase();
  if (
    email.length > 254 ||
    !/^[a-z0-9!#$%&'*+/=?^_\x60{|}~.-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(
      email,
    ) ||
    email.startsWith(".") ||
    email.includes("..") ||
    email.includes(".@")
  )
    return invalid();
  const row = {
    email,
    pet: body.pet,
    created_at: new Date().toISOString(),
  };
  try {
    const cfg = cloudConfig();
    if (cfg) {
      const status = await enroll(cfg, req, email, body.pet);
      if (status === "limited")
        return Response.json(
          { error: "Please wait before trying again" },
          { status: 429, headers: { "Retry-After": "600" } },
        );
    } else {
      const dir = previewDirectory(req);
      const file = path.join(
        dir,
        createHash("sha256").update(email).digest("hex") + ".json",
      );
      const temp = path.join(dir, randomUUID() + ".tmp");
      await mkdir(dir, { recursive: true, mode: 0o700 });
      await writeFile(temp, JSON.stringify(row), { flag: "wx", mode: 0o600 });
      try {
        await link(temp, file);
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code !== "EEXIST") throw err;
      } finally {
        await unlink(temp);
      }
    }
  } catch {
    return Response.json({ error: "Storage unavailable" }, { status: 503 });
  }
  // Card serials are cosmetic and never stored with subscriber data.
  const serial = randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase();
  return Response.json({ serial });
}
