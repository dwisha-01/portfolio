"use client";

import { useRef, useState, type FormEvent } from "react";
import { SITE, SKILL_GROUPS } from "@/lib/site";
import ResumePanel from "./Resume";
import type { Settings } from "@/lib/types";

const SECTION_IDS = ["home", "about", "work", "skills", "resume", "contact"];
const label = (n: string) => n.toLowerCase();

type Line = { text: string; kind: "cmd" | "out" | "dim" };

export default function Skills({ projectNames, settings }: { projectNames: string[]; settings: Settings }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const bodyRef = useRef<HTMLDivElement>(null);

  const push = (...l: Line[]) => {
    setLines((prev) => [...prev, ...l]);
    requestAnimationFrame(() => {
      const el = bodyRef.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  };

  const run = (raw: string) => {
    const cmd = raw.trim();
    push({ text: `$ ${cmd}`, kind: "cmd" });
    if (!cmd) return;
    const [c, a] = cmd.toLowerCase().split(/\s+/);
    const out = (t: string, kind: Line["kind"] = "out") => push({ text: t, kind });

    if (c === "help") {
      out("help          this list\nwhoami        who built this\nls            list projects\nskills        show the skill list again\nresume        jump to my resume\nopen <name>   jump to: " + SECTION_IDS.join(", ") + "\ntheme         toggle dark mode\nclear         clear the screen");
    } else if (c === "whoami") {
      out(`${SITE.name.toLowerCase()}. B.Tech IT student at DJSCE, Mumbai. full-stack developer.`);
    } else if (c === "ls") {
      if (projectNames.length === 0) out("(empty)", "dim");
      projectNames.forEach((n) => out(`drwxr-xr-x  ${n.toLowerCase().replace(/\s+/g, "-")}/`));
    } else if (c === "skills") {
      SKILL_GROUPS.forEach((g) => out(`// ${label(g.name)}: ${g.items.join(", ")}`));
    } else if (c === "open") {
      if (a && SECTION_IDS.includes(a)) {
        out(`opening ${a}...`, "dim");
        document.getElementById(a)?.scrollIntoView({ behavior: "smooth" });
      } else out(`open: pick one of ${SECTION_IDS.join(", ")}`, "dim");
    } else if (c === "resume") {
      out("opening resume...", "dim");
      document.getElementById("resume")?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (c === "theme") {
      window.dispatchEvent(new CustomEvent("dw:theme"));
      out("toggled the theme.", "dim");
    } else if (c === "clear") {
      setLines([]);
    } else if (c === "hi" || c === "hello") {
      out("hello, human.");
    } else if (c === "sudo") {
      out("nice try.");
    } else {
      out(`${c}: command not found. type help`, "dim");
    }
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = value;
    setValue("");
    run(v);
  };

  return (
    <section id="skills" className="band" data-sec="skills" aria-labelledby="skills-t">
      <div className="deco" aria-hidden="true">
        <span className="shape ring" style={{ right: "4%", top: "7%" }} />
      </div>
      <div className="wrap">
        <div className="sec-head">
          <h2 id="skills-t" className="sec-title">Skills &amp; resume</h2>
          <p className="sec-sub">A little bit of code, a lot of curiosity. Here&apos;s what&apos;s in my toolkit.</p>
        </div>
        <div className="skills-grid">
          <ResumePanel settings={settings} />
          <div className="win term">
            <div className="win-bar" style={{ ["--accent" as string]: "var(--sky)" }}>
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="win-title">dwisha@portfolio:~</span>
            </div>
            <div className="win-body" ref={bodyRef} onClick={() => document.getElementById("term-in")?.focus()}>
              <p className="tl cmd">$ skills --list --all</p>
              {SKILL_GROUPS.map((g) => (
                <div key={g.name}>
                  <p className="tg">{`// ${label(g.name)}`}</p>
                  <div className="tchips">
                    {g.items.map((s) => (
                      <span className="chip" key={s} style={{ ["--c" as string]: `var(${g.color})` }}>{s}</span>
                    ))}
                  </div>
                </div>
              ))}
              <p className="tl dim" style={{ marginTop: 14 }}>this terminal works. type help for commands</p>
              {lines.map((l, i) => (
                <p key={i} className={`tl ${l.kind === "out" ? "" : l.kind}`}>{l.text}</p>
              ))}
              <form className="term-in" onSubmit={submit} autoComplete="off">
                <span aria-hidden="true">$</span>
                <input
                  id="term-in"
                  type="text"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  aria-label="Terminal command"
                  spellCheck={false}
                  autoCapitalize="off"
                />
              </form>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
