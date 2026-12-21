"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cardColor } from "./ProjectCard";
import ProjectTile from "./ProjectTile";
import { STATUS_LABEL, type Project } from "@/lib/types";

export default function Projects({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const tags = useMemo(() => {
    // The 8 most used tags, so the filter row stays short as projects grow.
    const counts = new Map<string, number>();
    projects.forEach((p) => p.tags.forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)));
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([t]) => t);
  }, [projects]);

  const shown = projects.filter((p) => filter === "all" || p.tags.includes(filter));
  const open = projects.find((p) => p.id === openId) || null;
  const openIndex = open ? projects.indexOf(open) : 0;

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    }
    if (!open && d.open) d.close();
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  const close = () => {
    document.documentElement.style.overflow = "";
    setOpenId(null);
  };

  return (
    <section id="work" className="band" data-sec="work" aria-labelledby="work-t">
      <div className="deco" aria-hidden="true">
        <span className="shape star" style={{ right: "7%", top: "8%" }} />
        <span className="shape diamond" style={{ left: "3%", top: "40%", animationDelay: "-3s" }} />
      </div>
      <div className="wrap">
        <div className="sec-head">
          <h2 id="work-t" className="sec-title">Projects</h2>
          <p className="sec-sub">A collection of ideas turned into projects, experiments, and solutions. Some are shipped, some are still evolving. Click a card to explore the story behind each build.</p>
        </div>

        {projects.length === 0 ? (
          <div className="empty">$ ls ~/projects<br />No projects yet. New ones appear here as soon as they are added.</div>
        ) : (
          <>
            <div className="filters" role="group" aria-label="Filter projects by tag">
              {["all", ...tags].map((t) => (
                <button key={t} type="button" aria-pressed={t === filter} onClick={() => setFilter(t)}>
                  {t}
                </button>
              ))}
            </div>
            <ul className="ptiles" aria-label="Projects">
              {shown.map((p) => (
                <ProjectTile key={p.id} project={p} index={projects.indexOf(p)} onOpen={() => setOpenId(p.id)} />
              ))}
            </ul>
          </>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className="modal"
        aria-label={open ? open.title : "Project details"}
        onClose={close}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
      >
        {open && (
          <>
            <div className="win-bar" style={{ ["--accent" as string]: cardColor(openIndex) }}>
              <span className="win-title">{open.slug || "project"}.md</span>
              <button type="button" className="close" onClick={close}>close ✕</button>
            </div>
            <div className="modal-body">
              {open.cover && (
                <div className="cover" style={{ aspectRatio: "16 / 9" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={open.cover} alt={`${open.title} screenshot`} />
                </div>
              )}
              <h2>{open.title}</h2>
              <div className="row">
                <span className={`pill ${open.status}`}>{STATUS_LABEL[open.status]}</span>
                {open.tags.map((t) => (
                  <span className="chip" key={t}>{t}</span>
                ))}
              </div>
              <p className="desc">{open.description || open.summary}</p>
              {!open.liveUrl && !open.repoUrl && <p className="hint" style={{ margin: 0 }}>Links to the live demo and the code are coming soon.</p>}
              {(open.liveUrl || open.repoUrl) && (
                <div className="actions">
                  {open.liveUrl && (
                    <a className="btn primary" href={open.liveUrl} target="_blank" rel="noopener noreferrer">Live site ↗</a>
                  )}
                  {open.repoUrl && (
                    <a className="btn" href={open.repoUrl} target="_blank" rel="noopener noreferrer">Code ↗</a>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </dialog>
    </section>
  );
}
