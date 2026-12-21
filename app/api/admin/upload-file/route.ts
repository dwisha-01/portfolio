import { NextResponse } from "next/server";
import { getDb, hasDb } from "@/lib/db";
import { isAdmin } from "@/lib/auth";

const MAX_BYTES = 4_000_000; // Vercel rejects request bodies over about 4.5 MB.

// Stores a PDF (your resume) in MongoDB. It is served from /api/file/<id>.
export async function POST(req: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb) return NextResponse.json({ error: "Connect MongoDB first." }, { status: 503 });

  const type = (req.headers.get("content-type") || "").split(";")[0].trim();
  if (type !== "application/pdf") {
    return NextResponse.json({ error: "Upload a PDF file." }, { status: 400 });
  }
  const bytes = Buffer.from(await req.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_BYTES) {
    return NextResponse.json(
      { error: "The PDF must be under 4 MB. Paste a Google Drive link instead if it is bigger." },
      { status: 400 },
    );
  }
  if (bytes.subarray(0, 4).toString("latin1") !== "%PDF") {
    return NextResponse.json({ error: "That file is not a valid PDF." }, { status: 400 });
  }

  const db = await getDb();
  const res = await db.collection("files").insertOne({ type, data: bytes, createdAt: new Date() });
  return NextResponse.json({ url: `/api/file/${res.insertedId.toString()}` });
}
