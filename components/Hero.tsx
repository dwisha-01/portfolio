"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Draggable from "./Draggable";
import { usePhoto } from "./usePhoto";
import { SITE } from "@/lib/site";
import type { Settings } from "@/lib/types";

function Typed({ words }: { words: string[] }) {
  const [text, setText] = useState(words[0]);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let i = 0;
    let pos = words[0].length;
    let deleting = true;
    let timer: ReturnType<typeof setTimeout>;
    const step = () => {
      const word = words[i];
      if (deleting) {
        pos--;
        setText(word.slice(0, Math.max(pos, 0)));
        if (pos <= 0) {
          deleting = false;
          i = (i + 1) % words.length;
          pos = 0;
        }
        timer = setTimeout(step, 45);
      } else {
        pos++;
        setText(words[i].slice(0, pos));
        if (pos >= words[i].length) {
          deleting = true;
          timer = setTimeout(step, 1900);
          return;
        }
        timer = setTimeout(step, 85);
      }
    };
    timer = setTimeout(step, 1800);
    return () => clearTimeout(timer);
  }, [words]);
  return <span>{text}</span>;
}

const ICON = {
  github: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"/></svg>
  ),
  mail: (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="2.5" y="4.5" width="19" height="15" rx="2.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>
  ),
  resume: (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2.5H6.5a2 2 0 0 0-2 2v15a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8Z"/><path d="M14 2.5V8h5.5"/><path d="M8.5 13h7M8.5 17h5"/></svg>
  ),
};

// Laid out in an oval around the ID card (left/top are each tag's centre).
const STICKERS: { t: string; c: string; l: string; top: string; r: number }[] = [
  { t: "TypeScript", c: "--sky", l: "25.8%", top: "7.2%", r: 0 },
  { t: "Express.js", c: "--white", l: "69.8%", top: "7.2%", r: 0 },
  { t: "Python", c: "--tang", l: "87.6%", top: "33.6%", r: 0 },
  { t: "Node.js", c: "--lemon", l: "88.7%", top: "62.5%", r: 0 },
  { t: "React Native", c: "--sky", l: "76.1%", top: "89.4%", r: 0 },
  { t: "Next.js", c: "--mint", l: "47.4%", top: "94.4%", r: 0 },
  { t: "MongoDB", c: "--pink", l: "19.1%", top: "89.4%", r: 0 },
  { t: "React", c: "--mint", l: "8.4%", top: "62.5%", r: 0 },
  { t: "Java", c: "--lemon", l: "9.6%", top: "33.6%", r: 0 },
];

export default function Hero({ settings }: { settings: Settings }) {
  const gh = settings.github ? `https://github.com/${settings.github}` : "";
  const email = settings.email || SITE.email;
  const photoOk = usePhoto();
  const [flipped, setFlipped] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);

  // The badge leans toward the mouse. Touch screens skip this and just tap to flip.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = tiltRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = Math.max(-1.4, Math.min(1.4, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
    const y = Math.max(-1.4, Math.min(1.4, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
    el.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 11}deg)`;
  };
  const onLeave = () => {
    if (tiltRef.current) tiltRef.current.style.transform = "";
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped((f) => !f);
    }
  };

  return (
    <section id="home" className="band" data-sec="home" aria-label="Introduction">
      <div className="deco" aria-hidden="true">
        <span className="glyph" style={{ left: "-2%", bottom: "-8%" }}>{"{ }"}</span>
        <span className="shape star" style={{ left: "47%", top: "14%" }} />
        <span className="shape plus" style={{ left: "5%", top: "78%", animationDelay: "-3s" }} />
        <span className="shape diamond" style={{ right: "6%", top: "18%", animationDelay: "-2s" }} />
        <span className="shape ring" style={{ right: "4%", bottom: "12%", animationDelay: "-5s" }} />
      </div>
      <div className="wrap hero-grid">
        <div className="win hero-win">
          <div className="win-bar" style={{ ["--accent" as string]: "var(--lilac)" }}>
            <span className="dots" aria-hidden="true"><i /><i /><i /></span>
            <span className="win-title">hello.exe</span>
          </div>
          {settings.openToWork && (
            <div className="stamp" aria-hidden="true">
              <svg viewBox="0 0 120 120">
                <defs>
                  <path id="circ" d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" />
                </defs>
                <circle cx="60" cy="60" r="58" fill="#3ddc97" stroke="#1b1530" strokeWidth="3" />
                <circle cx="60" cy="60" r="29" fill="none" stroke="#1b1530" strokeWidth="2" strokeDasharray="3 4" />
                <text fontFamily="JetBrains Mono, monospace" fontWeight="800" fontSize="14.5" letterSpacing="1.2" fill="#1b1530">
                  <textPath href="#circ" textLength="266" lengthAdjust="spacing">OPEN TO INTERNSHIPS ★ </textPath>
                </text>
              </svg>
              <span className="star" />
            </div>
          )}
          <div className="win-body">
            <div className="hello-top">
              <span className="eyebrow">Hi, I&apos;m</span>
            </div>
            <h1 className="name">
              {SITE.firstName}
              <br />
              Gada
            </h1>
            <p className="role" aria-label="Role">
              <Typed words={SITE.roles} />
              <span className="caret" aria-hidden="true" />
            </p>
            <p className="lede">{SITE.lede}</p>
            <div className="actions">
              <a className="btn primary" href="#work">
                View projects <span aria-hidden="true">→</span>
              </a>
              <a className="btn" href="#contact">Contact me</a>
            </div>
            <div className="links icon-links">
              {gh && (
                <a href={gh} target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">
                  {ICON.github}
                </a>
              )}
              {settings.linkedin && (
                <a href={settings.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">
                  {ICON.linkedin}
                </a>
              )}
              <a href={`mailto:${email}`} aria-label={`Email ${email}`} title={email}>
                {ICON.mail}
              </a>
              <a href="#resume" aria-label="Resume" title="Resume">
                {ICON.resume}
              </a>
            </div>
          </div>
        </div>

        <div className="yard" data-bound onPointerMove={onMove} onPointerLeave={onLeave}>
          <div className="lanyard">
            <div className="strap" aria-hidden="true" />
            <div className="clip" aria-hidden="true" />
            <div className="badge-tilt" ref={tiltRef}>
              <div
                className={`badge-flip${flipped ? " flipped" : ""}`}
                role="button"
                tabIndex={0}
                aria-pressed={flipped}
                aria-label="Developer ID badge. Press to flip it over."
                onClick={() => setFlipped((f) => !f)}
                onKeyDown={onKey}
              >
                <div className="face front">
                  <div className="badge-slot" aria-hidden="true" />
                  <div className="badge-band">DJSCE IT</div>
                  <div className="badge-photo">
                    {photoOk ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src="/me.png" alt="" />
                    ) : (
                      <span aria-hidden="true">DG</span>
                    )}
                  </div>
                  <div className="badge-name">{SITE.name}</div>
                  <div className="badge-role">Full-stack developer</div>
                  <ul className="badge-meta">
                    <li>Mumbai</li>
                    <li>3rd year IT</li>
                    <li>DevOps Honours</li>
                  </ul>
                  <div className="barcode" aria-hidden="true" />
                  <div className="flip-hint">tap to flip</div>
                </div>
                <div className="face back">
                  <div className="badge-slot" aria-hidden="true" />
                  <p className="b-cmd">$ stack --top</p>
                  <p className="b-out">MERN, Java</p>
                  <p className="b-cmd">$ status</p>
                  <p className="b-out">{settings.openToWork ? "open to internships" : "heads down, building"}</p>
                  <div className="flip-hint">tap to flip back</div>
                </div>
              </div>
            </div>
          </div>

          <div className="stickers" aria-label="Tech stickers you can drag around">
            {STICKERS.map((s) => (
              <Draggable
                key={s.t}
                className="tchip"
                style={{ left: s.l, top: s.top, ["--c" as string]: `var(${s.c})` }}
                rotate={s.r}
              >
                {s.t}
              </Draggable>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
