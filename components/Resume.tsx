"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Settings } from "@/lib/types";
import { SITE } from "@/lib/site";

const ZOOM = 2.4;
const LENS = 168;

/** Resume preview and resume.txt card. Lives inside the Skills & resume section. */
export default function ResumePanel({ settings }: { settings: Settings }) {
  // Files uploaded from /admin win; otherwise use the resume kept in /public.
  const resumeImage = settings.resumeImage || SITE.resumeImage;
  const resumeUrl = settings.resumeUrl || SITE.resumePdf;
  const wrapRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const ownFile = resumeUrl.startsWith("/api/file/") || resumeUrl === SITE.resumePdf;
  const downloadHref = resumeUrl.startsWith("/api/file/") ? `${resumeUrl}?download=1` : resumeUrl;

  // A round magnifier follows the mouse over the resume.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || !resumeImage) return;
    const wrap = wrapRef.current;
    const lens = lensRef.current;
    if (!wrap || !lens) return;
    const r = wrap.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const half = LENS / 2;
    lens.style.opacity = "1";
    lens.style.left = `${x - half}px`;
    lens.style.top = `${y - half}px`;
    lens.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
    lens.style.backgroundPosition = `${-(x * ZOOM - half)}px ${-(y * ZOOM - half)}px`;
  };
  const onLeave = () => {
    if (lensRef.current) lensRef.current.style.opacity = "0";
  };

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
    setOpen(false);
    setZoomed(false);
  };

  const hasAnything = Boolean(resumeImage || resumeUrl);

  return (
    <div className="resume-block" id="resume">
          <div className="paper-wrap" ref={wrapRef} onPointerMove={onMove} onPointerLeave={onLeave}>
            <span className="sheet sheet-a" aria-hidden="true" />
            <span className="sheet sheet-b" aria-hidden="true" />
            {resumeImage ? (
              <>
                <button
                  type="button"
                  className="paper"
                  onClick={() => setOpen(true)}
                  aria-label="Open the resume full size"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={resumeImage} alt="Dwisha Gada's resume" />
                </button>
                <div
                  ref={lensRef}
                  className="lens"
                  aria-hidden="true"
                  style={{ backgroundImage: `url("${resumeImage}")` }}
                />
              </>
            ) : (
              <div className="paper ph" aria-label="Resume preview coming soon">
                <i style={{ width: "46%", height: 16 }} />
                <i style={{ width: "30%" }} />
                <i style={{ width: "100%", marginTop: 14 }} />
                <i style={{ width: "92%" }} />
                <i style={{ width: "96%" }} />
                <i style={{ width: "40%", marginTop: 14, height: 14 }} />
                <i style={{ width: "100%" }} />
                <i style={{ width: "88%" }} />
                <i style={{ width: "94%" }} />
                <i style={{ width: "40%", marginTop: 14, height: 14 }} />
                <i style={{ width: "100%" }} />
                <i style={{ width: "76%" }} />
                <span className="ph-note">Resume preview coming soon</span>
              </div>
            )}
          </div>

          <div className="actions resume-actions">
            {resumeUrl && (
              <a
                className="btn primary"
                href={downloadHref}
                {...(ownFile ? { download: "Dwisha-Gada-Resume.pdf" } : { target: "_blank", rel: "noopener noreferrer" })}
              >
                {ownFile ? "Download PDF" : "Open resume"} <span aria-hidden="true">↓</span>
              </a>
            )}
            {resumeImage && (
              <button type="button" className="btn" onClick={() => setOpen(true)}>
                View full size <span aria-hidden="true">⤢</span>
              </button>
            )}
          </div>
          {!hasAnything && <p className="hint">The full resume will be available to download here soon.</p>}

      <dialog
        ref={dialogRef}
        className="modal wide"
        aria-label="Resume, full size"
        onClose={close}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
      >
        {open && (
          <>
            <div className="win-bar" style={{ ["--accent" as string]: "var(--lemon)" }}>
              <span className="win-title">resume.png</span>
              <span style={{ display: "flex", gap: 8 }}>
                <button type="button" className="close" onClick={() => setZoomed((z) => !z)}>
                  {zoomed ? "fit to screen" : "zoom in"}
                </button>
                <button type="button" className="close" onClick={close}>close ✕</button>
              </span>
            </div>
            <div className="modal-body">
              <div className={`rv${zoomed ? " zoomed" : ""}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={resumeImage} alt="Dwisha Gada's resume, full size" />
              </div>
              {resumeUrl && (
                <div className="actions">
                  <a
                    className="btn primary"
                    href={downloadHref}
                    {...(ownFile ? { download: "Dwisha-Gada-Resume.pdf" } : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {ownFile ? "Download PDF" : "Open resume"} ↓
                  </a>
                </div>
              )}
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
