"use client";

import { useEffect, useRef } from "react";
import { JOURNEY } from "@/lib/site";

export default function Journey() {
  const lineRef = useRef<HTMLDivElement>(null);

  // The orange line draws itself as you scroll down the timeline.
  useEffect(() => {
    const el = lineRef.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = (vh * 0.6 - r.top) / r.height;
      el.style.setProperty("--fill", String(Math.max(0, Math.min(1, p))));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section id="journey" className="band" data-sec="journey" aria-labelledby="journey-t">
      <div className="deco" aria-hidden="true">
        <span className="shape star" style={{ left: "4%", top: "7%" }} />
        <span className="shape blob" style={{ right: "3%", top: "30%", animationDelay: "-2s" }} />
      </div>
      <div className="wrap">
        <div className="sec-head">
          <h2 id="journey-t" className="sec-title">Journey</h2>
          <p className="sec-sub">College, committees and hackathons so far.</p>
        </div>
        <div className="timeline" ref={lineRef}>
          {JOURNEY.map((j, i) => (
            <div className="tl-item" key={j.title} style={{ ["--c" as string]: `var(${j.color})` }}>
              <article className="card">
                <div className="meta">
                  <span className="pill">{j.kind}</span>
                </div>
                <h3>{j.title}</h3>
                <span className="place">{j.place}</span>
                <p>{j.text}</p>
              </article>
              <span className="sr">{`Step ${i + 1}`}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
