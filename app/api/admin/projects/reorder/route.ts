import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb, hasDb } from "@/lib/db";
import { parseId } from "@/lib/data";
import { isAdmin } from "@/lib/auth";

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first." }, { status: 503 });

  const body = (await req.json().catch(() => ({}))) as { ids?: unknown };
  if (!Array.isArray(body.ids)) return NextResponse.json({ error: "ids must be a list." }, { status: 400 });

  const ops = [];
  for (let i = 0; i < body.ids.length; i++) {
    const _id = typeof body.ids[i] === "string" ? parseId(body.ids[i] as string) : null;
    if (_id) ops.push({ updateOne: { filter: { _id }, update: { $set: { order: i } } } });
  }
  if (ops.length) {
    const db = await getDb();
    await db.collection("projects").bulkWrite(ops);
  }
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
