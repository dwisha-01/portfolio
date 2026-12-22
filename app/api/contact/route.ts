import { NextResponse } from "next/server";
import { getDb, hasDb } from "@/lib/db";
import { SITE } from "@/lib/site";

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Emails the message to Dwisha through Resend. Returns true when it was sent. */
async function notifyByEmail(email: string, message: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return false;
  const to = process.env.CONTACT_TO_EMAIL || SITE.email;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || "Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: email,
        subject: `New message from ${email} (portfolio)`,
        text: `From: ${email}\n\n${message}\n\nReply to this email to answer them directly.`,
        html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.55">
<p style="margin:0 0 8px"><b>New message from your portfolio</b></p>
<p style="margin:0 0 14px">From: <a href="mailto:${esc(email)}">${esc(email)}</a></p>
<div style="padding:14px 16px;border-left:4px solid #ff7a3d;background:#faf7ff;white-space:pre-wrap">${esc(message)}</div>
<p style="margin:14px 0 0;color:#666">Press Reply to answer them directly.</p></div>`,
      }),
    });
    if (!res.ok) {
      console.error("Resend email failed", res.status, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (err) {
    console.error("Resend email failed", err);
    return false;
  }
}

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

  // Save to the admin Inbox and email it, at the same time. Success if either worked.
  const saved = (async () => {
    if (!hasDb) return false;
    try {
      const db = await getDb();
      await db.collection("messages").insertOne({ email, message, read: false, createdAt: new Date() });
      return true;
    } catch (err) {
      console.error("Saving contact message failed", err);
      return false;
    }
  })();
  const [inInbox, emailed] = await Promise.all([saved, notifyByEmail(email, message)]);

  if (!hasDb && !process.env.RESEND_API_KEY) {
    // Local preview with nothing configured.
    return NextResponse.json({ ok: true, demo: true });
  }
  if (!inInbox && !emailed) {
    return NextResponse.json(
      { error: `Couldn't send that right now. Please email me directly at ${SITE.email}.` },
      { status: 503 },
    );
  }
  return NextResponse.json({ ok: true });
}
