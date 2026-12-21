"use client";

import { useEffect, useRef, useState } from "react";
import { BIT_LINES } from "@/lib/site";

type SectionId = keyof typeof BIT_LINES;

/** Bit, the blob. Eyes follow the mouse. Click for a tip that matches the section you are in. */
export default function Mascot({ size = 240 }: { size?: number }) {
  const rootRef = useRef<HTMLButtonElement>(null);
  const [line, setLine] = useState<string>(BIT_LINES.home[0]);
  const [hop, setHop] = useState(false);
  const idx = useRef(0);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const move = (e: globalThis.PointerEvent) => {
      const pupils = rootRef.current?.querySelectorAll<SVGCircleElement>(".pupil");
      pupils?.forEach((p) => {
        const eye = p.previousElementSibling as SVGCircleElement;
        const r = eye.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy) || 1;
        const m = Math.min(5, dist / 20);
        p.style.transform = `translate(${(dx / dist) * m}px, ${(dy / dist) * m}px)`;
      });
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const onClick = () => {
    // Pick a tip for whichever section is in view.
    const sec = (document.documentElement.dataset.sec as SectionId) || "home";
    const lines = BIT_LINES[sec] ?? BIT_LINES.home;
    idx.current = (idx.current + 1) % lines.length;
    setLine(lines[idx.current]);
    setHop(true);
    window.setTimeout(() => setHop(false), 480);
  };

  return (
    <button
      ref={rootRef}
      type="button"
      className={`bit${hop ? " hop" : ""}`}
      onClick={onClick}
      aria-label="Bit the mascot. Click for a tip."
    >
      <span className="bubble">{line}</span>
      <svg width={size} height={size * 1.083} viewBox="0 0 120 130" aria-hidden="true">
        <g className="antenna">
          <path d="M60 24 L60 6" stroke="#1B1530" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="6" r="6" fill="#FF7A3D" stroke="#1B1530" strokeWidth="3" />
        </g>
        <ellipse cx="42" cy="124" rx="13" ry="6" fill="#FFD84D" stroke="#1B1530" strokeWidth="3" />
        <ellipse cx="78" cy="124" rx="13" ry="6" fill="#FFD84D" stroke="#1B1530" strokeWidth="3" />
        <path
          d="M60 22C92 22 108 48 106 78C104 104 86 120 60 120C34 120 16 104 14 78C12 48 28 22 60 22Z"
          fill="#3DDC97"
          stroke="#1B1530"
          strokeWidth="3.5"
        />
        <ellipse cx="34" cy="86" rx="8" ry="5" fill="#FF8FC7" opacity=".85" />
        <ellipse cx="86" cy="86" rx="8" ry="5" fill="#FF8FC7" opacity=".85" />
        <circle cx="42" cy="66" r="13" fill="#fff" stroke="#1B1530" strokeWidth="3" />
        <circle className="pupil" cx="42" cy="66" r="6" fill="#1B1530" />
        <circle cx="78" cy="66" r="13" fill="#fff" stroke="#1B1530" strokeWidth="3" />
        <circle className="pupil" cx="78" cy="66" r="6" fill="#1B1530" />
        <path d="M50 92Q60 102 70 92" fill="none" stroke="#1B1530" strokeWidth="3.5" strokeLinecap="round" />
      </svg>
    </button>
  );
}
