import { NextResponse } from "next/server";
import { getDb, hasDb } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2_500_000;

// Receives a (browser-resized) image and stores it in MongoDB.
// It is served back from /api/img/<id>, so no extra file storage service is needed.
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first." }, { status: 503 });

  const type = (req.headers.get("content-type") || "").split(";")[0].trim();
  if (!ALLOWED.includes(type)) {
    return NextResponse.json({ error: "Use a JPG, PNG or WebP image." }, { status: 400 });
  }
  const bytes = Buffer.from(await req.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_BYTES) {
    return NextResponse.json({ error: "Image must be under 2.5 MB." }, { status: 400 });
  }

  const db = await getDb();
  const res = await db.collection("images").insertOne({ type, data: bytes, createdAt: new Date() });
  return NextResponse.json({ url: `/api/img/${res.insertedId.toString()}` });
}
