import { getDb, hasDb } from "@/lib/db";
import { parseId } from "@/lib/data";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  const _id = parseId(params.id);
  if (!_id || !hasDb) return new Response("Not found", { status: 404 });

  const db = await getDb();
  const doc = await db.collection("images").findOne({ _id });
  if (!doc) return new Response("Not found", { status: 404 });

  // The driver returns stored bytes as a BSON Binary; .buffer holds the raw bytes.
  const raw = doc.data?.buffer ?? doc.data;
  const body = new Uint8Array(raw);
  return new Response(body, {
    headers: {
      "Content-Type": String(doc.type || "image/jpeg"),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
