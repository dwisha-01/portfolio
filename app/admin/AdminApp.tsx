"use client";

import { useRef, useState, type FormEvent } from "react";
import ProjectCard from "@/components/ProjectCard";
import { STATUS_LABEL, type Message, type Project, type Settings, type Status } from "@/lib/types";

type Tab = "projects" | "inbox" | "profile";

type Draft = {
  id: string | null;
  title: string;
  summary: string;
  description: string;
  tags: string;
  status: Status;
  featured: boolean;
  published: boolean;
  liveUrl: string;
  repoUrl: string;
  cover: string;
};

const EMPTY: Draft = {
  id: null, title: "", summary: "", description: "", tags: "", status: "building",
  featured: false, published: true, liveUrl: "", repoUrl: "", cover: "",
};

function toDraft(p: Project): Draft {
  return { ...p, tags: p.tags.join(", ") };
}

async function api<T>(url: string, method: string, body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(json.error || `Request failed (error ${res.status}). Reload the page to see if there is a database problem.`);
  return json;
}

/** Shrinks a picked image in the browser so uploads stay small and fast. */
async function resizeImage(file: File, maxWidth = 1200, quality = 0.85): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Could not process the image.");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process the image."))), "image/jpeg", quality),
  );
}

export default function AdminApp({
  initialProjects,
  initialMessages,
  initialSettings,
  dbReady,
  dbError,
}: {
  initialProjects: Project[];
  initialMessages: Message[];
  initialSettings: Settings;
  dbReady: boolean;
  dbError?: string;
}) {
  const [tab, setTab] = useState<Tab>("projects");
  const [projects, setProjects] = useState(initialProjects);
  const [messages, setMessages] = useState(initialMessages);
  const [settings, setSettings] = useState(initialSettings);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [toast, setToast] = useState("");
  const toastTimer = useRef<ReturnType<typeof setTimeout>>();
  const fileRef = useRef<HTMLInputElement>(null);
  const resumeImgRef = useRef<HTMLInputElement>(null);
  const resumePdfRef = useRef<HTMLInputElement>(null);

  const say = (t: string) => {
    setToast(t);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2800);
  };
  const fail = (e: unknown) => say(e instanceof Error ? e.message : "Something went wrong.");

  const reload = async () => {
    const r = await api<{ projects: Project[] }>("/api/admin/projects", "GET");
    setProjects(r.projects);
  };

  const saveDraft = async (e: FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    try {
      const payload = { ...draft, tags: draft.tags.split(",").map((t) => t.trim()).filter(Boolean) };
      if (draft.id) {
        const r = await api<{ project: Project }>(`/api/admin/projects/${draft.id}`, "PUT", payload);
        setProjects((ps) => ps.map((p) => (p.id === r.project.id ? r.project : p)));
        say("Saved. The live site is updated.");
      } else {
        const r = await api<{ project: Project }>("/api/admin/projects", "POST", payload);
        setProjects((ps) => [r.project, ...ps]);
        say("Added. It is live on your site now.");
      }
      setDraft(null);
    } catch (err) {
      fail(err);
    }
    setSaving(false);
  };

  const togglePublished = async (p: Project) => {
    try {
      const r = await api<{ project: Project }>(`/api/admin/projects/${p.id}`, "PUT", { ...p, published: !p.published });
      setProjects((ps) => ps.map((x) => (x.id === p.id ? r.project : x)));
      say(r.project.published ? "Visible on the site." : "Hidden from the site.");
    } catch (err) {
      fail(err);
    }
  };

  const remove = async (p: Project) => {
    try {
      await api(`/api/admin/projects/${p.id}`, "DELETE");
      setProjects((ps) => ps.filter((x) => x.id !== p.id));
      setConfirmDel(null);
      if (draft?.id === p.id) setDraft(null);
      say("Deleted.");
    } catch (err) {
      fail(err);
    }
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= projects.length) return;
    const next = [...projects];
    [next[i], next[j]] = [next[j], next[i]];
    setProjects(next);
    try {
      await api("/api/admin/projects/reorder", "POST", { ids: next.map((p) => p.id) });
    } catch (err) {
      fail(err);
      reload().catch(() => {});
    }
  };

  const seed = async () => {
    try {
      await api("/api/admin/seed", "POST");
      await reload();
      say("Starter projects added.");
    } catch (err) {
      fail(err);
    }
  };

  const upload = async (file: File | undefined) => {
    if (!file || !draft) return;
    try {
      say("Uploading...");
      const blob = await resizeImage(file);
      const res = await fetch("/api/admin/upload", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error || "Upload failed.");
      setDraft((d) => (d ? { ...d, cover: json.url as string } : d));
      say("Image uploaded.");
    } catch (err) {
      fail(err);
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  const persistSettings = async (next: Settings, okMessage: string) => {
    setSettings(next);
    try {
      const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", next);
      setSettings(r.settings);
      say(okMessage);
    } catch (err) {
      fail(err);
    }
  };

  const uploadResumeImage = async (file: File | undefined) => {
    if (!file) return;
    try {
      say("Uploading...");
      const blob = await resizeImage(file, 1600, 0.9);
      const res = await fetch("/api/admin/upload", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error || "Upload failed.");
      await persistSettings({ ...settings, resumeImage: json.url }, "Resume preview is live on the site.");
    } catch (err) {
      fail(err);
    }
    if (resumeImgRef.current) resumeImgRef.current.value = "";
  };

  const uploadResumePdf = async (file: File | undefined) => {
    if (!file) return;
    try {
      if (file.type !== "application/pdf") throw new Error("Choose a PDF file.");
      say("Uploading...");
      const res = await fetch("/api/admin/upload-file", { method: "POST", headers: { "Content-Type": "application/pdf" }, body: file });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error || "Upload failed.");
      await persistSettings({ ...settings, resumeUrl: json.url }, "Resume PDF is live. Visitors can download it.");
    } catch (err) {
      fail(err);
    }
    if (resumePdfRef.current) resumePdfRef.current.value = "";
  };

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const r = await api<{ settings: Settings }>("/api/admin/settings", "PUT", settings);
      setSettings(r.settings);
      say("Profile saved.");
    } catch (err) {
      fail(err);
    }
    setSaving(false);
  };

  const markRead = async (m: Message, read: boolean) => {
    try {
      await api("/api/admin/messages", "PATCH", { id: m.id, read });
      setMessages((ms) => ms.map((x) => (x.id === m.id ? { ...x, read } : x)));
    } catch (err) {
      fail(err);
    }
  };
  const delMessage = async (m: Message) => {
    try {
      await api(`/api/admin/messages?id=${m.id}`, "DELETE");
      setMessages((ms) => ms.filter((x) => x.id !== m.id));
    } catch (err) {
      fail(err);
    }
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  const unread = messages.filter((m) => !m.read).length;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const previewTags = draft ? draft.tags.split(",").map((t) => t.trim()).filter(Boolean) : [];

  return (
    <div className="admin">
      <div className="admin-wrap">
        <div className="admin-top">
          <h1>admin.app</h1>
          <span className="spacer" style={{ flex: 1 }} />
          <a className="btn small" href="/" target="_blank" rel="noopener noreferrer">View site ↗</a>
          <button className="btn small" type="button" onClick={logout}>Log out</button>
        </div>

        {!dbReady && !dbError && (
          <div className="notice">
            MongoDB is not connected yet, so changes can&apos;t be saved. Add <code>MONGODB_URI</code> to your environment
            variables and redeploy. The README has the 3-minute steps.
          </div>
        )}
        {dbError && (
          <div className="notice">
            <b>Database problem:</b> {dbError} Nothing can be saved until this is fixed. After fixing it, reload this page.
          </div>
        )}

        <div className="tabs" role="group" aria-label="Admin sections">
          <button type="button" aria-pressed={tab === "projects"} onClick={() => setTab("projects")}>Projects</button>
          <button type="button" aria-pressed={tab === "inbox"} onClick={() => setTab("inbox")}>
            Inbox{unread > 0 && <span className="badge">{unread}</span>}
          </button>
          <button type="button" aria-pressed={tab === "profile"} onClick={() => setTab("profile")}>Profile &amp; resume</button>
        </div>

        {tab === "projects" && (
          <div className="admin-split">
            <div>
              <button className="btn hot" type="button" onClick={() => setDraft({ ...EMPTY })} disabled={!dbReady}>
                + New project
              </button>
              {projects.length === 0 ? (
                <div className="empty" style={{ marginTop: 16 }}>
                  No projects yet.
                  <div style={{ marginTop: 12 }}>
                    <button className="btn small" type="button" onClick={seed} disabled={!dbReady}>
                      Add my starter projects
                    </button>
                  </div>
                </div>
              ) : (
                <div className="plist">
                  {projects.map((p, i) => (
                    <div key={p.id} className={`prow${p.published ? "" : " draft"}`}>
                      <div className="thumb">
                        {p.cover ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.cover} alt="" />
                        ) : (
                          p.title.charAt(0).toUpperCase()
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h3>{p.title}</h3>
                        <div className="sub">
                          <span className={`pill ${p.status}`}>{STATUS_LABEL[p.status]}</span>
                          {!p.published && <span className="pill">hidden</span>}
                          {p.tags.slice(0, 3).map((t) => (
                            <span className="chip" key={t}>{t}</span>
                          ))}
                        </div>
                      </div>
                      <div className="tools">
                        <button className="tool" type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${p.title} up`}>↑</button>
                        <button className="tool" type="button" onClick={() => move(i, 1)} disabled={i === projects.length - 1} aria-label={`Move ${p.title} down`}>↓</button>
                        <button className="tool" type="button" onClick={() => setDraft(toDraft(p))}>Edit</button>
                        <button className="tool" type="button" onClick={() => togglePublished(p)}>{p.published ? "Hide" : "Show"}</button>
                        {confirmDel === p.id ? (
                          <>
                            <button className="tool danger" type="button" onClick={() => remove(p)}>Really delete?</button>
                            <button className="tool" type="button" onClick={() => setConfirmDel(null)}>Cancel</button>
                          </>
                        ) : (
                          <button className="tool danger" type="button" onClick={() => setConfirmDel(p.id)}>Delete</button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              {draft ? (
                <form className="panel" onSubmit={saveDraft}>
                  <h2>{draft.id ? "Edit project" : "New project"}</h2>
                  <div className="field">
                    <label htmlFor="f-title">Title</label>
                    <input id="f-title" type="text" required maxLength={80} value={draft.title} onChange={(e) => set("title", e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="f-sum">One-line summary</label>
                    <input id="f-sum" type="text" required maxLength={200} value={draft.summary} onChange={(e) => set("summary", e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="f-desc">Full description (shows in the popup)</label>
                    <textarea id="f-desc" maxLength={4000} value={draft.description} onChange={(e) => set("description", e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor="f-tags">Tags, separated by commas</label>
                    <input id="f-tags" type="text" placeholder="React, Node.js" value={draft.tags} onChange={(e) => set("tags", e.target.value)} />
                  </div>
                  <div className="two">
                    <div className="field">
                      <label htmlFor="f-status">Status</label>
                      <select id="f-status" value={draft.status} onChange={(e) => set("status", e.target.value as Status)}>
                        <option value="building">In progress</option>
                        <option value="shipped">Shipped</option>
                        <option value="paused">Paused</option>
                      </select>
                    </div>
                    <div className="field" style={{ alignSelf: "end" }}>
                      <label className="check">
                        <input type="checkbox" checked={draft.published} onChange={(e) => set("published", e.target.checked)} />
                        Visible on the site
                      </label>
                    </div>
                  </div>
                  <div className="two">
                    <div className="field">
                      <label htmlFor="f-live">Live link</label>
                      <input id="f-live" type="url" placeholder="https://..." value={draft.liveUrl} onChange={(e) => set("liveUrl", e.target.value)} />
                    </div>
                    <div className="field">
                      <label htmlFor="f-repo">Code link</label>
                      <input id="f-repo" type="url" placeholder="https://github.com/..." value={draft.repoUrl} onChange={(e) => set("repoUrl", e.target.value)} />
                    </div>
                  </div>
                  <div className="field">
                    <label htmlFor="f-cover">Cover image</label>
                    <div className="cover-row">
                      <input id="f-cover" type="text" inputMode="url" placeholder="Paste a link, or upload" value={draft.cover} onChange={(e) => set("cover", e.target.value)} />
                      <button className="btn small" type="button" onClick={() => fileRef.current?.click()}>Upload</button>
                      <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr" tabIndex={-1} aria-label="Choose a cover image" onChange={(e) => upload(e.target.files?.[0])} />
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                    <button className="btn primary" type="submit" disabled={saving}>{saving ? "Saving..." : draft.id ? "Save changes" : "Add to site"}</button>
                    <button className="btn" type="button" onClick={() => setDraft(null)}>Cancel</button>
                  </div>
                  <div className="preview">
                    <p className="eyebrow" style={{ marginBottom: 8 }}>Preview</p>
                    <ProjectCard
                      index={draft.id ? Math.max(0, projects.findIndex((p) => p.id === draft.id)) : 0}
                      project={{ title: draft.title, summary: draft.summary, tags: previewTags, status: draft.status, cover: draft.cover }}
                    />
                  </div>
                </form>
              ) : (
                <div className="panel">
                  <h2>How this works</h2>
                  <p className="hint" style={{ marginTop: 0 }}>
                    Click <b>+ New project</b>, fill in the form and hit Add. It appears on your live site straight away,
                    no code and no redeploy. Use the arrows to change the order, Hide to take a project offline without deleting it.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === "inbox" && (
          <div className="plist" style={{ marginTop: 0 }}>
            {messages.length === 0 && <div className="empty">No messages yet. Anything sent from the contact form lands here.</div>}
            {messages.map((m) => (
              <div key={m.id} className={`msg${m.read ? "" : " unread"}`}>
                <div className="top">
                  <span>{m.email}</span>
                  <span>{m.createdAt ? new Date(m.createdAt).toLocaleString() : ""}</span>
                </div>
                <p>{m.message}</p>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <a className="tool" href={`mailto:${m.email}`}>Reply</a>
                  <button className="tool" type="button" onClick={() => markRead(m, !m.read)}>{m.read ? "Mark unread" : "Mark read"}</button>
                  <button className="tool danger" type="button" onClick={() => delMessage(m)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === "profile" && (
          <form className="panel" style={{ position: "static", maxWidth: 560 }} onSubmit={saveSettings}>
            <h2>Profile &amp; resume</h2>
            <div className="field">
              <label htmlFor="s-gh">GitHub username</label>
              <input id="s-gh" type="text" value={settings.github} onChange={(e) => setSettings({ ...settings, github: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="s-li">LinkedIn profile link</label>
              <input id="s-li" type="url" placeholder="https://www.linkedin.com/in/..." value={settings.linkedin} onChange={(e) => setSettings({ ...settings, linkedin: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="s-em">Public email</label>
              <input id="s-em" type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value })} />
            </div>
            <div className="field">
              <label htmlFor="s-rimg">Resume screenshot (shown on the site, visitors can zoom it)</label>
              <div className="cover-row">
                <input id="s-rimg" type="text" inputMode="url" placeholder="Upload a screenshot, or paste an image link" value={settings.resumeImage} onChange={(e) => setSettings({ ...settings, resumeImage: e.target.value })} />
                <button className="btn small" type="button" disabled={!dbReady} onClick={() => resumeImgRef.current?.click()}>Upload</button>
                <input ref={resumeImgRef} type="file" accept="image/png,image/jpeg,image/webp" className="sr" tabIndex={-1} aria-label="Choose a resume screenshot" onChange={(e) => uploadResumeImage(e.target.files?.[0])} />
              </div>
              {settings.resumeImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={settings.resumeImage} alt="Current resume screenshot" style={{ marginTop: 10, maxWidth: 160, border: "2.5px solid var(--line)", borderRadius: 6 }} />
              )}
            </div>
            <div className="field">
              <label htmlFor="s-cv">Resume file (the PDF people download)</label>
              <div className="cover-row">
                <input id="s-cv" type="text" inputMode="url" placeholder="Upload a PDF, or paste a Google Drive link" value={settings.resumeUrl} onChange={(e) => setSettings({ ...settings, resumeUrl: e.target.value })} />
                <button className="btn small" type="button" disabled={!dbReady} onClick={() => resumePdfRef.current?.click()}>Upload PDF</button>
                <input ref={resumePdfRef} type="file" accept="application/pdf" className="sr" tabIndex={-1} aria-label="Choose your resume PDF" onChange={(e) => uploadResumePdf(e.target.files?.[0])} />
              </div>
              <p className="hint">PDFs up to 4 MB upload here. Larger files: paste a Google Drive share link.</p>
            </div>
            <div className="field">
              <label htmlFor="s-now">Now building (shows on the About section)</label>
              <input id="s-now" type="text" maxLength={140} value={settings.nowBuilding} onChange={(e) => setSettings({ ...settings, nowBuilding: e.target.value })} />
            </div>
            <div className="field">
              <label className="check">
                <input type="checkbox" checked={settings.openToWork} onChange={(e) => setSettings({ ...settings, openToWork: e.target.checked })} />
                Show the &quot;open to internships&quot; stamp
              </label>
            </div>
            <button className="btn primary" type="submit" disabled={saving || !dbReady}>{saving ? "Saving..." : "Save profile"}</button>
          </form>
        )}
      </div>
      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">{toast}</div>
    </div>
  );
}
