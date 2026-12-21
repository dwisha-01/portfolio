import { NextResponse } from "next/server";
import { getDb, hasDb } from "@/lib/db";
import { getMessages, parseId } from "@/lib/data";
import { isAdmin } from "@/lib/auth";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ messages: await getMessages() });
}

export async function PATCH(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first." }, { status: 503 });
  const body = (await req.json().catch(() => ({}))) as { id?: unknown; read?: unknown };
  const _id = typeof body.id === "string" ? parseId(body.id) : null;
  if (!_id) return NextResponse.json({ error: "Bad id." }, { status: 400 });
  const db = await getDb();
  await db.collection("messages").updateOne({ _id }, { $set: { read: Boolean(body.read) } });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first." }, { status: 503 });
  const id = new URL(req.url).searchParams.get("id") || "";
  const _id = parseId(id);
  if (!_id) return NextResponse.json({ error: "Bad id." }, { status: 400 });
  const db = await getDb();
  await db.collection("messages").deleteOne({ _id });
  return NextResponse.json({ ok: true });
}
