import { SITE } from "@/lib/site";

export default function Ticker() {
  const items = [...SITE.marquee, ...SITE.marquee];
  return (
    <div className="ticker" aria-hidden="true">
      <div className="ticker-track">
        {[...items, ...items].map((t, i) => (
          <span key={i}>{t} ////</span>
        ))}
      </div>
    </div>
  );
}
