import { STATUS_LABEL, type Project } from "@/lib/types";

const CYCLE = ["--lemon", "--pink", "--sky", "--lilac", "--tang", "--white"];

export function cardColor(i: number) {
  return `var(${CYCLE[i % CYCLE.length]})`;
}

type Props = {
  project: Pick<Project, "title" | "summary" | "tags" | "status" | "cover"> & Partial<Pick<Project, "liveUrl" | "repoUrl">>;
  index: number;
  onOpen?: () => void;
};

/** One project card. Used on the public site and as the live preview in the admin form. */
export default function ProjectCard({ project: p, index, onOpen }: Props) {
  const inner = (
    <>
      <div className={`cover${p.cover ? "" : " ph"}`}>
        {p.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.cover} alt="" loading="lazy" />
        ) : (
          <span aria-hidden="true">{(p.title || "?").charAt(0).toUpperCase()}</span>
        )}
      </div>
      <div className="card-body">
      <div className="meta">
        <span className={`pill ${p.status}`}>{STATUS_LABEL[p.status]}</span>
        {onOpen && (
          <span className="open">
            {p.liveUrl ? "demo · " : ""}
            {p.repoUrl ? "code · " : ""}
            open →
          </span>
        )}
      </div>
      <h3>{p.title || "Untitled project"}</h3>
      <p>{p.summary || "A one-line summary goes here."}</p>
      <div className="row">
        {p.tags.map((t) => (
          <span className="chip" key={t}>{t}</span>
        ))}
      </div>
      </div>
    </>
  );
  const style = { ["--c" as string]: cardColor(index) };
  return onOpen ? (
    <button type="button" className="card" style={style} onClick={onOpen}>
      {inner}
    </button>
  ) : (
    <div className="card" style={style}>
      {inner}
    </div>
  );
}
