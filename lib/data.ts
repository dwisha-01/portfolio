import { ObjectId, type Document, type WithId } from "mongodb";
import { getDb, hasDb } from "./db";
import { DEFAULT_SETTINGS } from "./site";
import { seedAsProjects } from "./seed";
import type { Message, Project, ProjectInput, Settings, Status } from "./types";

const STATUSES: Status[] = ["building", "shipped", "paused"];

export function toProject(doc: WithId<Document>): Project {
  return {
    id: doc._id.toString(),
    title: String(doc.title ?? ""),
    slug: String(doc.slug ?? ""),
    summary: String(doc.summary ?? ""),
    description: String(doc.description ?? ""),
    tags: Array.isArray(doc.tags) ? doc.tags.map(String) : [],
    status: STATUSES.includes(doc.status) ? doc.status : "building",
    featured: Boolean(doc.featured),
    published: doc.published !== false,
    liveUrl: String(doc.liveUrl ?? ""),
    repoUrl: String(doc.repoUrl ?? ""),
    cover: String(doc.cover ?? ""),
    order: typeof doc.order === "number" ? doc.order : 0,
    createdAt: doc.createdAt instanceof Date ? doc.createdAt.toISOString() : new Date(0).toISOString(),
  };
}

/** Projects shown on the public site. Falls back to the starter set when no database is configured. */
export async function getProjects(opts: { includeDrafts?: boolean } = {}): Promise<Project[]> {
  if (!hasDb) return opts.includeDrafts ? [] : seedAsProjects();
  try {
    const db = await getDb();
    const filter = opts.includeDrafts ? {} : { published: { $ne: false } };
    const docs = await db
      .collection("projects")
      .find(filter)
      .sort({ order: 1, createdAt: -1 })
      .toArray();
    return docs.map(toProject);
  } catch (err) {
    console.error("getProjects failed", err);
    return opts.includeDrafts ? [] : seedAsProjects();
  }
}

export async function getSettings(): Promise<Settings> {
  if (!hasDb) return DEFAULT_SETTINGS;
  try {
    const db = await getDb();
    const doc = await db.collection("settings").findOne({ key: "main" });
    if (!doc) return DEFAULT_SETTINGS;
    return {
      github: typeof doc.github === "string" ? doc.github : DEFAULT_SETTINGS.github,
      linkedin: typeof doc.linkedin === "string" ? doc.linkedin : DEFAULT_SETTINGS.linkedin,
      email: typeof doc.email === "string" ? doc.email : "",
      resumeUrl: typeof doc.resumeUrl === "string" ? doc.resumeUrl : "",
      resumeImage: typeof doc.resumeImage === "string" ? doc.resumeImage : "",
      openToWork: doc.openToWork !== false,
      nowBuilding: typeof doc.nowBuilding === "string" ? doc.nowBuilding : DEFAULT_SETTINGS.nowBuilding,
    };
  } catch (err) {
    console.error("getSettings failed", err);
    return DEFAULT_SETTINGS;
  }
}

export async function getMessages(): Promise<Message[]> {
  if (!hasDb) return [];
  try {
    const db = await getDb();
    const docs = await db.collection("messages").find({}).sort({ createdAt: -1 }).limit(200).toArray();
    return docs.map((d) => ({
      id: d._id.toString(),
      email: String(d.email ?? ""),
      message: String(d.message ?? ""),
      createdAt: d.createdAt instanceof Date ? d.createdAt.toISOString() : "",
      read: Boolean(d.read),
    }));
  } catch (err) {
    console.error("getMessages failed", err);
    return [];
  }
}

/* ---------- input cleaning shared by the admin API ---------- */

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function safeUrl(v: unknown): string {
  const s = str(v, 500);
  if (!s) return "";
  // Files on this site, like /projects/acutrack.jpg or uploads under /api/img/.
  if (/^\/(?!\/)[\w\-./%]*$/.test(s) && !s.includes("..")) return s;
  return /^https?:\/\//i.test(s) ? s : "";
}

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "project"
  );
}

export function cleanProject(body: unknown): ProjectInput | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const title = str(b.title, 80);
  const summary = str(b.summary, 200);
  if (!title || !summary) return null;
  const tagsRaw = Array.isArray(b.tags)
    ? b.tags
    : typeof b.tags === "string"
      ? b.tags.split(",")
      : [];
  const tags = tagsRaw
    .map((t) => str(t, 24))
    .filter(Boolean)
    .slice(0, 8);
  return {
    title,
    slug: slugify(str(b.slug, 80) || title),
    summary,
    description: str(b.description, 4000),
    tags,
    status: STATUSES.includes(b.status as Status) ? (b.status as Status) : "building",
    featured: Boolean(b.featured),
    published: b.published !== false,
    liveUrl: safeUrl(b.liveUrl),
    repoUrl: safeUrl(b.repoUrl),
    cover: safeUrl(b.cover),
  };
}

export function cleanSettings(body: unknown): Settings | null {
  if (!body || typeof body !== "object") return null;
  const b = body as Record<string, unknown>;
  const email = str(b.email, 120);
  return {
    github: str(b.github, 60).replace(/^https?:\/\/github\.com\//i, "").replace(/\/+$/, ""),
    linkedin: safeUrl(b.linkedin),
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : "",
    resumeUrl: safeUrl(b.resumeUrl),
    resumeImage: safeUrl(b.resumeImage),
    openToWork: Boolean(b.openToWork),
    nowBuilding: str(b.nowBuilding, 140),
  };
}

export function parseId(id: string): ObjectId | null {
  return ObjectId.isValid(id) && id.length === 24 ? new ObjectId(id) : null;
}
