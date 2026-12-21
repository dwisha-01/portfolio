import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getDb, hasDb } from "@/lib/db";
import { cleanProject, getProjects, toProject } from "@/lib/data";
import { isAdmin } from "@/lib/auth";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ projects: await getProjects({ includeDrafts: true }) });
}

export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first (MONGODB_URI)." }, { status: 503 });

  const input = cleanProject(await req.json().catch(() => null));
  if (!input) return NextResponse.json({ error: "A title and a one-line summary are required." }, { status: 400 });

  const db = await getDb();
  const col = db.collection("projects");
  // New projects go to the top of the list.
  const first = await col.find({}).sort({ order: 1 }).limit(1).next();
  const order = typeof first?.order === "number" ? first.order - 1 : 0;
  const doc = { ...input, order, createdAt: new Date() };
  const result = await col.insertOne(doc);
  revalidatePath("/");
  return NextResponse.json({ project: toProject({ _id: result.insertedId, ...doc }) }, { status: 201 });
}
