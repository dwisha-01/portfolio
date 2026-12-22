import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { dbErrorMessage, getDb, hasDb } from "@/lib/db";
import { SEED_PROJECTS } from "@/lib/seed";
import { isAdmin } from "@/lib/auth";

// Adds the starter projects, only when the collection is empty.
export async function POST() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first." }, { status: 503 });

  try {
    const db = await getDb();
    const col = db.collection("projects");
    if ((await col.countDocuments()) > 0) {
      return NextResponse.json({ error: "You already have projects." }, { status: 409 });
    }
    await col.insertMany(SEED_PROJECTS.map((p) => ({ ...p, createdAt: new Date() })));
  } catch (err) {
    console.error("Seeding projects failed", err);
    return NextResponse.json({ error: dbErrorMessage(err) }, { status: 500 });
  }
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
