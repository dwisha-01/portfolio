"use client";

import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { cardColor } from "./ProjectCard";
import { STATUS_LABEL, type Project } from "@/lib/types";

// Strap length and tilt repeat in a loop, so any number of projects hangs naturally.
const DROP = [34, 84, 56, 98, 44, 72];
const TILT = [-3, 2.5, -1.5, 3, -2.5, 1.5];

/** One project hanging from the rail. Tap to flip it over and read the story. */
export default function ProjectBadge({ project: p, index, onMore }: { project: Project; index: number; onMore: () => void }) {
  const [flipped, setFlipped] = useState(false);
  const toggle = () => setFlipped((f) => !f);
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggle();
    }
  };
  const stop = (e: MouseEvent) => e.stopPropagation();
  const story = p.description || p.summary;

  return (
    <li
      className="hang"
      style={{
        ["--c" as string]: cardColor(index),
        ["--drop" as string]: `${DROP[index % DROP.length]}px`,
        ["--tilt" as string]: `${TILT[index % TILT.length]}deg`,
      }}
    >
      <span className="hang-strap" aria-hidden="true" />
      <div
        className={`pbadge${flipped ? " flipped" : ""}`}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={`${p.title}. Press to flip the badge and read the story.`}
        onClick={toggle}
        onKeyDown={onKey}
      >
        <div className="pface pfront">
          <span className="pslot" aria-hidden="true" />
          <span className={`pill ${p.status}`}>{STATUS_LABEL[p.status]}</span>
          <h3>{p.title}</h3>
          <p className="psum">{p.summary}</p>
          <div className="ptags">
            {p.tags.slice(0, 5).map((t) => (
              <span key={t}>{t}</span>
            ))}
            {p.tags.length > 5 && <span>+{p.tags.length - 5}</span>}
          </div>
          <span className="pbar" aria-hidden="true" />
        </div>
        <div className="pface pback">
          <span className="pslot" aria-hidden="true" />
          {p.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="pcover" src={p.cover} alt="" loading="lazy" />
          )}
          <p className="pcmd">$ cat story.md</p>
          <p className="pstory">{story}</p>
          <div className="plinks">
            {p.liveUrl && (
              <a href={p.liveUrl} target="_blank" rel="noopener noreferrer" onClick={stop} tabIndex={flipped ? 0 : -1}>live ↗</a>
            )}
            {p.repoUrl && (
              <a href={p.repoUrl} target="_blank" rel="noopener noreferrer" onClick={stop} tabIndex={flipped ? 0 : -1}>code ↗</a>
            )}
            <button
              type="button"
              tabIndex={flipped ? 0 : -1}
              onClick={(e) => {
                stop(e);
                onMore();
              }}
            >
              full story →
            </button>
          </div>
          <span className="pflip">tap to flip back</span>
        </div>
      </div>
    </li>
  );
}
