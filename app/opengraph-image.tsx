import { ImageResponse } from "next/og";

export const alt = "Dwisha Gada, full-stack developer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The picture LinkedIn shows when your link is shared.
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "70px 90px",
          background: "#cbbdff",
          color: "#1b1530",
          position: "relative",
        }}
      >
        <div style={{ display: "flex", fontSize: 30, letterSpacing: 6, fontWeight: 700 }}>HI, I'M</div>
        <div style={{ display: "flex", fontSize: 150, fontWeight: 800, lineHeight: 1, marginTop: 8 }}>Dwisha Gada</div>
        <div style={{ display: "flex", fontSize: 44, fontWeight: 600, marginTop: 24 }}>
          Full-stack developer. Open to internships.
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 44 }}>
          {[
            ["React", "#3ddc97"],
            ["Node.js", "#ffd84d"],
            ["MongoDB", "#ff8fc7"],
            ["Flutter", "#78c8ff"],
            ["Python", "#ff7a3d"],
          ].map(([t, c]) => (
            <div
              key={t}
              style={{
                display: "flex",
                padding: "10px 26px",
                fontSize: 30,
                fontWeight: 700,
                background: c,
                border: "5px solid #1b1530",
                borderRadius: 999,
              }}
            >
              {t}
            </div>
          ))}
        </div>
        <div
          style={{
            position: "absolute",
            right: 90,
            top: 80,
            width: 210,
            height: 210,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#3ddc97",
            border: "8px solid #1b1530",
            borderRadius: 40,
            fontSize: 110,
            fontWeight: 800,
            transform: "rotate(6deg)",
          }}
        >
          DG
        </div>
      </div>
    ),
    { ...size },
  );
}
