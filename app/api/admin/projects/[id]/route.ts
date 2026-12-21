import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb, hasDb } from "@/lib/db";
import { cleanProject, parseId, toProject } from "@/lib/data";
import { isAdmin } from "@/lib/auth";

type Ctx = { params: { id: string } };

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first." }, { status: 503 });
  const _id = parseId(params.id);
  if (!_id) return NextResponse.json({ error: "Bad id." }, { status: 400 });

  const input = cleanProject(await req.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "A title and a one-line summary are required." }, { status: 400 });

  const db = await getDb();
  const updated = await db
    .collection("projects")
    .findOneAndUpdate({ _id }, { $set: input }, { returnDocument: "after" });
  if (!updated) return NextResponse.json({ error: "Project not found." }, { status: 404 });
  revalidatePath("/");
  return NextResponse.json({ project: toProject(updated) });
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first." }, { status: 503 });
  const _id = parseId(params.id);
  if (!_id) return NextResponse.json({ error: "Bad id." }, { status: 400 });

  const db = await getDb();
  await db.collection("projects").deleteOne({ _id });
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
