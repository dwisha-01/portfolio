import { getDb, hasDb } from "@/lib/db";
import { parseId } from "@/lib/data";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  const _id = parseId(params.id);
  if (!_id || !hasDb) return new Response("Not found", { status: 404 });

  const db = await getDb();
  const doc = await db.collection("files").findOne({ _id });
  if (!doc) return new Response("Not found", { status: 404 });

  const raw = doc.data?.buffer ?? doc.data;
  const download = new URL(req.url).searchParams.get("download") === "1";
  return new Response(new Uint8Array(raw), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="Dwisha-Gada-Resume.pdf"`,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
