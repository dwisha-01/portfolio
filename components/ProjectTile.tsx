import { cardColor } from "./ProjectCard";
import { STATUS_LABEL, type Project } from "@/lib/types";

// GitHub-style language dots: the same tag always gets the same colour.
const DOTS = ["#3ddc97", "#ffd84d", "#ff8fc7", "#7cc8ff", "#b8a4ff", "#ff7a3d", "#9be7ff", "#c3f584"];
const dotFor = (tag: string) => DOTS[[...tag].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) >>> 0, 7) % DOTS.length];

/** One project as a code-editor window. Everything here comes from the project saved in /admin. */
export default function ProjectTile({ project: p, index, onOpen }: { project: Project; index: number; onOpen: () => void }) {
  const path = p.slug || p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return (
    <li className="ptile">
      <article className="win ptile-win">
        <div className="win-bar" style={{ ["--accent" as string]: cardColor(index) }}>
          <span className="dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="win-title ptile-path">~/projects/{path}</span>
          <span className={`ptile-status ${p.status}`}>
            <i aria-hidden="true" />
            {STATUS_LABEL[p.status]}
          </span>
        </div>
        <div className="ptile-body">
          {p.cover && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="ptile-cover" src={p.cover} alt={`${p.title} screenshot`} loading="lazy" />
          )}
          <div className="ptile-text">
            <h3>{p.title}</h3>
            <p>{p.summary}</p>
            {p.tags.length > 0 && (
              <ul className="ptile-stack" aria-label="Tech stack">
                {p.tags.map((t) => (
                  <li key={t}>
                    <i style={{ background: dotFor(t) }} aria-hidden="true" />
                    {t}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
        <div className="ptile-foot">
          {p.liveUrl && (
            <a href={p.liveUrl} target="_blank" rel="noopener noreferrer">live ↗</a>
          )}
          {p.repoUrl && (
            <a href={p.repoUrl} target="_blank" rel="noopener noreferrer">code ↗</a>
          )}
          <button type="button" onClick={onOpen}>
            details <span aria-hidden="true">→</span>
          </button>
        </div>
      </article>
    </li>
  );
}
