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
    global.__mongoClient = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 }).connect();
  }
  return global.__mongoClient;
}

export async function getDb(): Promise<Db> {
  return (await client()).db(process.env.MONGODB_DB || "portfolio");
}
