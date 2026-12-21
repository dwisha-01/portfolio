"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

const NAV = [
  { id: "home", label: "Home", color: "--lilac", d: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
  { id: "about", label: "About", color: "--lemon", d: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c1-4.5 4-6.5 8-6.5s7 2 8 6.5" },
  { id: "work", label: "Projects", color: "--mint", d: "M3 7a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" },
  { id: "skills", label: "Skills & resume", color: "--tang", d: "M4 6l6 6-6 6M13 19h7" },
  { id: "contact", label: "Contact", color: "--pink", d: "M3 6h18v12H3zM3.5 7l8.5 6.5L20.5 7" },
];

const SUN = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
const MOON = (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </svg>
);

export default function Shell({ children }: { children: ReactNode }) {
  const [active, setActive] = useState("home");
  const [dark, setDark] = useState(false);
  const [palOpen, setPalOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [palIdx, setPalIdx] = useState(0);
  const progressRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const prevFocus = useRef<HTMLElement | null>(null);

  /* theme */
  const readDark = () => {
    const t = document.documentElement.dataset.theme;
    return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  };
  const toggleTheme = useCallback(() => {
    const next = readDark() ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("dw-theme", next);
    } catch {}
    setDark(next === "dark");
  }, []);
  useEffect(() => {
    setDark(readDark());
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const sync = () => setDark(readDark());
    mq.addEventListener("change", sync);
    window.addEventListener("dw:theme", toggleTheme);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("dw:theme", toggleTheme);
    };
  }, [toggleTheme]);

  /* scroll spy + progress */
  useEffect(() => {
    document.documentElement.dataset.sec = "home";
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            setActive(e.target.id);
            document.documentElement.dataset.sec = e.target.id;
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) obs.observe(el);
    });

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        progressRef.current?.style.setProperty("--p", String(max > 0 ? window.scrollY / max : 0));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  /* command palette */
  const commands = [
    ...NAV.map((n) => ({ label: `Go to ${n.label}`, run: () => document.getElementById(n.id)?.scrollIntoView({ behavior: "smooth" }) })),
    { label: "Toggle dark mode", run: toggleTheme },
  ];
  const items = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  const openPalette = () => {
    prevFocus.current = document.activeElement as HTMLElement | null;
    setQuery("");
    setPalIdx(0);
    setPalOpen(true);
  };
  const closePalette = () => {
    setPalOpen(false);
    prevFocus.current?.focus?.();
  };
  const runItem = (i: number) => {
    const c = items[i];
    if (!c) return;
    closePalette();
    c.run();
  };
  useEffect(() => {
    if (palOpen) inputRef.current?.focus();
  }, [palOpen]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalOpen((o) => {
          if (!o) {
            prevFocus.current = document.activeElement as HTMLElement | null;
            setQuery("");
            setPalIdx(0);
          }
          return !o;
        });
      } else if (e.key === "Escape") {
        setPalOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Custom cursor: a dot that sticks to the pointer and a ring that trails it.
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0;
    const loop = () => {
      rx += (x - rx) * (still ? 1 : 0.2);
      ry += (y - ry) * (still ? 1 : 0.2);
      dot.style.transform = `translate(${x}px, ${y}px)`;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      raf = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      root.classList.add("cursor-on");
      const t = e.target as Element | null;
      const text = t?.closest("input, textarea, select, [contenteditable='true']");
      const drag = !text && t?.closest(".draggable");
      const hot = !text && !drag && t?.closest("a, button, [role='button'], label, summary");
      ring.classList.toggle("hot", Boolean(hot));
      ring.classList.toggle("drag", Boolean(drag));
      root.classList.toggle("cursor-text", Boolean(text));
      kick();
    };
    const onDown = () => ring.classList.add("press");
    const onUp = () => ring.classList.remove("press");
    const onLeave = () => root.classList.remove("cursor-on");
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      root.classList.remove("has-cursor", "cursor-on", "cursor-text");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // Moving backgrounds: a soft glow follows the mouse, and the floating shapes drift a little with it.
  const spotRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    let raf = 0;
    let x = 0;
    let y = 0;
    const paint = () => {
      raf = 0;
      const spot = spotRef.current;
      if (spot) {
        spot.style.setProperty("--mx", `${x}px`);
        spot.style.setProperty("--my", `${y}px`);
        spot.classList.add("on");
      }
      root.style.setProperty("--px", ((x / window.innerWidth) * 2 - 1).toFixed(3));
      root.style.setProperty("--py", ((y / window.innerHeight) * 2 - 1).toFixed(3));
    };
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onLeave = () => spotRef.current?.classList.remove("on");
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <>
      <div className="progress" ref={progressRef} aria-hidden="true" />
      <header className="topbar">
        <a className="logo" href="#home" aria-label="Dwisha Gada, back to top">DG</a>
        <div className="controls">
          <span className="status"><i aria-hidden="true" />open to internships</span>
          <button className="pill-btn kbd" type="button" onClick={openPalette} aria-label="Open command palette">
            Search <span>Ctrl K</span>
          </button>
          <button className="icon-btn" type="button" onClick={toggleTheme} aria-label="Toggle dark mode" aria-pressed={dark}>
            {dark ? SUN : MOON}
          </button>
        </div>
      </header>

      <main>{children}</main>
      <div className="spotlight" ref={spotRef} aria-hidden="true" />
      <div className="cursor-ring" ref={ringRef} aria-hidden="true" />
      <div className="cursor-dot" ref={dotRef} aria-hidden="true" />

      <nav className="dock" aria-label="Sections">
        {NAV.map((n) => (
          <a
            key={n.id}
            href={`#${n.id}`}
            data-label={n.label}
            aria-label={n.label}
            aria-current={active === n.id ? "true" : undefined}
            style={{ ["--c" as string]: `var(${n.color})` }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={n.d} />
            </svg>
          </a>
        ))}
      </nav>

      <div
        className="palette"
        hidden={!palOpen}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) closePalette();
        }}
      >
        <div className="palette-box" role="dialog" aria-modal="true" aria-label="Command palette">
          <input
            ref={inputRef}
            type="text"
            value={query}
            placeholder="Type a command..."
            autoComplete="off"
            aria-label="Command"
            onChange={(e) => {
              setQuery(e.target.value);
              setPalIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setPalIdx((i) => Math.min(items.length - 1, i + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setPalIdx((i) => Math.max(0, i - 1));
              } else if (e.key === "Enter") {
                e.preventDefault();
                runItem(palIdx);
              }
            }}
          />
          <ul role="listbox">
            {items.length === 0 && <li className="none">No match</li>}
            {items.map((c, i) => (
              <li key={c.label} role="option" aria-selected={i === palIdx} onClick={() => runItem(i)}>
                {c.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
