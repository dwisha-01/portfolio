import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;

export const hasDb = Boolean(uri);

declare global {
  // eslint-disable-next-line no-var
  var __mongoClient: Promise<MongoClient> | undefined;
}

function client(): Promise<MongoClient> {
  if (!uri) throw new Error("MONGODB_URI is not set");
  // Reuse the connection between requests (and between hot reloads in dev).
  if (!global.__mongoClient) {
    global.__mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 })
      .connect()
      .catch((err) => {
        // Don't keep a failed connection around, or every later request fails too.
        global.__mongoClient = undefined;
        throw err;
      });
  }
  return global.__mongoClient;
}

export async function getDb(): Promise<Db> {
  return (await client()).db(process.env.MONGODB_DB || "portfolio");
}

/** Turns a MongoDB error into a plain explanation with the fix. */
export function dbErrorMessage(err: unknown): string {
  const e = err as { name?: string; code?: number; message?: string } | undefined;
  const msg = String(e?.message || err || "");
  if (e?.code === 18 || /auth(entication)? failed|bad auth/i.test(msg)) {
    return "MongoDB rejected the username or password in MONGODB_URI. Check the user in Atlas → Database Access, and the password inside the connection string (no < > brackets; characters like @ # % must be encoded, e.g. @ → %40).";
  }
  if (/ENOTFOUND|querySrv|Invalid scheme|MongoParseError|URI must include|Invalid connection string/i.test(msg) || e?.name === "MongoParseError") {
    return "MONGODB_URI doesn't look like a valid connection string. Copy it again from Atlas → Connect → Drivers and replace <db_password> with your database password.";
  }
  if (e?.name === "MongoServerSelectionError" || /timed out|ECONNREFUSED|whitelist|not allowed|Server selection/i.test(msg)) {
    return "Couldn't reach MongoDB. In Atlas → Network Access, add 0.0.0.0/0 (Allow access from anywhere) so Vercel's servers can connect, wait a minute, then try again.";
  }
  return `Database error: ${msg.slice(0, 200)}`;
}

/** Quick connection test for the admin page. */
export async function checkDb(): Promise<{ ok: boolean; error?: string }> {
  if (!uri) return { ok: false };
  try {
    await (await getDb()).command({ ping: 1 });
    return { ok: true };
  } catch (err) {
    console.error("MongoDB check failed", err);
    return { ok: false, error: dbErrorMessage(err) };
  }
}
