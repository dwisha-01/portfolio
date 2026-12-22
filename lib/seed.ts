import type { Project } from "./types";

type Seed = Omit<Project, "id" | "createdAt">;

// Starter projects. Edit or delete them from /admin once the site is live.
export const SEED_PROJECTS: Seed[] = [
  {
    title: "AcuTrack",
    slug: "acutrack",
    summary: "Follows one person across many cameras, with one ID per person.",
    description:
      "A multi-camera people tracking system for retail analytics and surveillance.\n\nYOLOv8n finds people, and StrongSORT with OSNet re-identification keeps a single global ID for each person as they move between cameras. It runs at about 9 FPS on CPU and flags loitering, zone hopping and restricted-zone entry.\n\nNext up: upload a person's photo and see which camera spotted them, and when.",
    tags: ["Python", "OpenCV", "YOLOv8", "Flask"],
    status: "building",
    featured: true,
    published: true,
    liveUrl: "https://acutrack-v9n3.onrender.com/",
    repoUrl: "",
    cover: "/projects/acutrack.jpg",
    order: 0,
  },
  {
    title: "Codebase Onboarder",
    slug: "codebase-onboarder",
    summary: "Turns a public GitHub repo into an interactive guide to its code.",
    description:
      "Paste in a public GitHub repository and get a guided tour of how the code fits together, so a new contributor knows where to start reading.",
    tags: ["Developer tools", "AI"],
    status: "building",
    featured: false,
    published: true,
    liveUrl: "",
    repoUrl: "https://github.com/dwisha-01/codebase_onboarder",
    cover: "/projects/codebase-onboarder.jpg",
    order: 1,
  },
  {
    title: "CareerGPS AI",
    slug: "careergps",
    summary: "A career guidance platform that gives students a route, not a list.",
    description:
      "A MERN stack web app that uses the Gemini API to suggest career paths. Includes JWT login and file uploads with Multer.",
    tags: ["React", "Node.js", "MongoDB", "Express", "Gemini"],
    status: "building",
    featured: false,
    published: true,
    liveUrl: "https://career-gps-ai-six.vercel.app/",
    repoUrl: "",
    cover: "/projects/careergps.jpg",
    order: 2,
  },
  {
    title: "AI SMS Scam Detector",
    slug: "ai-sms-scam-detector",
    summary: "Paste a text message, find out if it looks like a scam.",
    description:
      "A TF-IDF and logistic regression classifier behind a Flask API, with a React interface for checking messages.",
    tags: ["Python", "scikit-learn", "Flask", "React"],
    status: "shipped",
    featured: false,
    published: true,
    liveUrl: "https://ai-scam-sms-detector.vercel.app/",
    repoUrl: "",
    cover: "/projects/ai-sms-scam-detector.jpg",
    order: 3,
  },
];

export function seedAsProjects(): Project[] {
  const now = new Date().toISOString();
  return SEED_PROJECTS.map((p, i) => ({ ...p, id: `seed-${i}`, createdAt: now }));
}
