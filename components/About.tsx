"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Draggable from "./Draggable";
import { usePhoto } from "./usePhoto";
import { ABOUT_NOTES, SITE } from "@/lib/site";
import type { Settings } from "@/lib/types";

const svg = (d: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {d}
  </svg>
);

// One icon per note label; anything unknown gets the sparkle.
const ICONS: Record<string, ReactNode> = {
  "Who I am": svg(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></>),
  "What I'm looking for": svg(<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></>),
  "Words & ideas": svg(<><path d="M4 20h4L19 9l-4-4L4 16v4Z" /><path d="m13.5 6.5 4 4" /></>),
  "Beyond the screen": svg(<><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /><path d="m6 6 2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18" /></>),
};

const NOTES = ABOUT_NOTES;
const TILTS = [-1.6, 1.3, 1.1, -1.4];

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function About(_props: { settings: Settings }) {
  const photoOk = usePhoto();
  // Cards pop in one by one the first time the section scrolls into view.
  const gridRef = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = gridRef.current;
    if (!el || !("IntersectionObserver" in window)) {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <section id="about" className="band" data-sec="about" aria-labelledby="about-t">
      <div className="deco" aria-hidden="true">
        <span className="shape plus" style={{ right: "6%", top: "10%" }} />
        <svg className="doodle squiggle" style={{ left: "34%", top: "7%" }} viewBox="0 0 160 40" aria-hidden="true">
          <path d="M4 24c12-18 22-18 30 0s20 18 30 0 20-18 30 0 20 18 30 0 18-14 30-4" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        </svg>
        <svg className="doodle spark" style={{ right: "18%", top: "6%" }} viewBox="0 0 40 40" aria-hidden="true">
          <path d="M20 2v10M20 28v10M2 20h10M28 20h10M8 8l6 6M26 26l6 6M32 8l-6 6M14 26l-6 6" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <span className="doodle dots" style={{ right: "3%", bottom: "14%" }} />
        <span className="shape blob" style={{ left: "3%", bottom: "6%", animationDelay: "-4s" }} />
      </div>
      <div className="wrap wide">
        <div className="sec-head">
          <h2 id="about-t" className="sec-title">About me</h2>
        </div>
        <div className={`about-grid${seen ? " seen" : ""}`} data-bound ref={gridRef}>
          <div className="photo win">
            <div className="win-bar" style={{ ["--accent" as string]: "var(--sky)" }}>
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="win-title">me.png</span>
            </div>
            <div className="photo-frame">
              {photoOk ? (
                // Put your photo at public/me.png and it shows up here.
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/me.png" alt={`Portrait of ${SITE.name}`} />
              ) : (
                <span className="initials" aria-hidden="true">DG</span>
              )}
            </div>
            <div className="hello-stamp" aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <defs>
                  <path id="hello-circ" d="M60,60 m-42,0 a42,42 0 1,1 84,0 a42,42 0 1,1 -84,0" />
                </defs>
                <circle cx="60" cy="60" r="57" fill="var(--lemon)" stroke="#1b1530" strokeWidth="3" />
                <text fontFamily="JetBrains Mono, monospace" fontWeight="800" fontSize="13" fill="#1b1530">
                  <textPath href="#hello-circ" textLength="258" lengthAdjust="spacing">HELLO · NAMASTE · HI THERE · </textPath>
                </text>
              </svg>
              <span className="wave">👋</span>
            </div>
          </div>
          {NOTES.map((n, i) => (
            <Draggable
              key={n.label}
              className={`note tile-${i + 1}`}
              rotate={TILTS[i % TILTS.length]}
              style={{ ["--c" as string]: `var(${n.color})`, ["--i" as string]: i }}
            >
              <div className="note-head">
                <span className="note-icon">{ICONS[n.label] ?? ICONS["Beyond the screen"]}</span>
                <div className="note-label">{n.label}</div>
              </div>
              <h3 className="note-title">{n.heading}</h3>
              <p>{n.text}</p>
            </Draggable>
          ))}
        </div>
      </div>
    </section>
  );
}
