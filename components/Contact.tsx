"use client";

import { useState, type FormEvent } from "react";
import { SITE } from "@/lib/site";
import type { Settings } from "@/lib/types";

type State = { kind: "idle" | "sending" | "ok" | "err"; text: string };

export default function Contact({ settings }: { settings: Settings }) {
  const [state, setState] = useState<State>({ kind: "idle", text: "" });

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState({ kind: "sending", text: "Sending..." });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          message: data.get("message"),
          website: data.get("website"),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string; demo?: boolean };
      if (!res.ok) {
        setState({ kind: "err", text: json.error || "Something went wrong. Try again." });
        return;
      }
      form.reset();
      setState({
        kind: "ok",
        text: json.demo ? "Preview mode: this message was not stored." : "Sent! I'll reply to your email soon.",
      });
    } catch {
      setState({ kind: "err", text: "Couldn't reach the server. Check your connection and try again." });
    }
  };

  const pins: { title: string; sub: string; href: string; color: string; rot: number }[] = [];
  if (settings.github) pins.push({ title: "GitHub", sub: `@${settings.github}`, href: `https://github.com/${settings.github}`, color: "--mint", rot: -1.5 });
  if (settings.linkedin) pins.push({ title: "LinkedIn", sub: SITE.name, href: settings.linkedin, color: "--lilac", rot: 1.5 });
  const email = settings.email || SITE.email;
  pins.push({ title: "Email", sub: email, href: `mailto:${email}`, color: "--lemon", rot: -1 });
  pins.push({ title: "Resume", sub: "See it and download", href: "#resume", color: "--sky", rot: 1 });

  return (
    <section id="contact" className="band" data-sec="contact" aria-labelledby="contact-t">
      <div className="deco" aria-hidden="true">
        <span className="shape star" style={{ left: "5%", top: "6%" }} />
        <span className="shape ring" style={{ right: "5%", bottom: "18%", animationDelay: "-4s" }} />
      </div>
      <div className="wrap">
        <div className="sec-head">
          <h2 id="contact-t" className="sec-title">Let&apos;s connect</h2>
          <p className="sec-sub">Hiring for an internship, or just want to say hi? Send a message.</p>
        </div>
        <div className="contact-grid">
          <div className="win">
            <div className="win-bar" style={{ ["--accent" as string]: "var(--lemon)" }}>
              <span className="dots" aria-hidden="true"><i /><i /><i /></span>
              <span className="win-title">contact.sh</span>
            </div>
            <form className="win-body" onSubmit={submit}>
              <div className="field">
                <label htmlFor="c-email">From (email)</label>
                <input id="c-email" name="email" type="email" required maxLength={120} placeholder="you@company.com" />
              </div>
              <div className="field">
                <label htmlFor="c-msg">Message</label>
                <textarea id="c-msg" name="message" required minLength={5} maxLength={2000} placeholder="Tell me about the role or project." />
              </div>
              <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
              <button className="btn hot" type="submit" disabled={state.kind === "sending"}>
                {state.kind === "sending" ? "Sending..." : "Send message"}
              </button>
              <p className={`form-msg ${state.kind === "err" ? "err" : "ok"}`} role="status" aria-live="polite">
                {state.kind === "sending" ? "" : state.text}
              </p>
            </form>
          </div>

          <div className="pins">
            {pins.map((p) => (
              <a
                key={p.title}
                className="pin"
                href={p.href}
                target={p.href.startsWith("mailto:") || p.href.startsWith("#") ? undefined : "_blank"}
                rel="noopener noreferrer"
                style={{ ["--c" as string]: `var(${p.color})`, ["--r" as string]: `${p.rot}deg`, rotate: `${p.rot}deg` }}
              >
                <h3>{p.title}</h3>
                <small>{p.sub}</small>
              </a>
            ))}
            {pins.length < 4 && (
              <div className="pin empty-pin">
                <h3>More soon</h3>
                <small>Links appear here once they are added.</small>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
