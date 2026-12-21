import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb, hasDb } from "@/lib/db";
import { cleanSettings, getSettings } from "@/lib/data";
import { isAdmin } from "@/lib/auth";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ settings: await getSettings() });
}

export async function PUT(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first." }, { status: 503 });
  const settings = cleanSettings(await req.json().catch(() => null));
  if (!settings) return NextResponse.json({ error: "Bad settings." }, { status: 400 });
  const db = await getDb();
  await db.collection("settings").updateOne({ key: "main" }, { $set: { key: "main", ...settings } }, { upsert: true });
  revalidatePath("/");
  return NextResponse.json({ settings });
}
