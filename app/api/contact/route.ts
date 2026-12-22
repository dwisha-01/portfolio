import { NextResponse } from "next/server";
import { getDb, hasDb } from "@/lib/db";
import { SITE } from "@/lib/site";

// Best-effort limit: 5 messages per hour per visitor address (resets when the server restarts).
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  // Hidden field that real visitors never fill in. Pretend success to bots.
  if (typeof body.website === "string" && body.website.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const email = typeof body.email === "string" ? body.email.trim().slice(0, 120) : "";
  const message = typeof body.message === "string" ? body.message.trim().slice(0, 2000) : "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email so I can reply." }, { status: 400 });
  }
  if (message.length < 5) {
    return NextResponse.json({ error: "Write a short message first." }, { status: 400 });
  }

  const ip = (req.headers.get("x-forwarded-for") || "unknown").split(",")[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 3_600_000);
  if (recent.length >= 5) {
    return NextResponse.json({ error: "Too many messages. Try again in an hour." }, { status: 429 });
  }
  hits.set(ip, [...recent, now]);

  if (!hasDb) {
    // Local preview without a database.
    return NextResponse.json({ ok: true, demo: true });
  }
  try {
    const db = await getDb();
    await db.collection("messages").insertOne({ email, message, read: false, createdAt: new Date() });
  } catch (err) {
    console.error("Saving contact message failed", err);
    return NextResponse.json(
      { error: `Couldn't send that right now. Please email me directly at ${SITE.email}.` },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true });
}
