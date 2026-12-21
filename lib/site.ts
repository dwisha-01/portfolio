import type { Settings } from "./types";

// Everything on the site that is NOT a project lives here.
// Projects, links and the "now building" line are edited from /admin.

export const SITE = {
  name: "Dwisha Gada",
  email: "gadadwisha@gmail.com",
  resumePdf: "/Dwisha-Gada-Resume.pdf",
  resumeImage: "/resume.png",
  firstName: "Dwisha",
  title: "Dwisha Gada | Full-stack developer and software engineer",
  description:
    "Dwisha Gada is an IT student at DJSCE, Mumbai, building full-stack apps and ML projects. Open to software engineering and full-stack internships.",
  roles: ["builder.", "full-stack dev.", "DevOps-curious.", "ML tinkerer."],
  lede: "Third-year IT student who builds full-stack apps and likes a good ML side quest. Looking for software engineering and full-stack internships.",
  marquee: [
    "FULL-STACK DEVELOPMENT",
    "DEVOPS",
    "MACHINE LEARNING",
    "COMPUTER VISION",
    "OPEN FOR INTERNSHIPS",
    "MERN",
    "REACT NATIVE",
  ],
};

export const DEFAULT_SETTINGS: Settings = {
  github: "dwisha-01",
  linkedin: "https://www.linkedin.com/in/dwisha-gada/",
  email: "gadadwisha@gmail.com",
  resumeUrl: "/Dwisha-Gada-Resume.pdf",
  resumeImage: "/resume.png",
  openToWork: true,
  nowBuilding: "AcuTrack, a multi-camera people tracking system",
};

export const ABOUT_NOTES = [
  {
    label: "Who I am",
    heading: "Building things, solving problems.",
    color: "--lemon",
    rotate: 0,
    text: "I'm a B.Tech Information Technology student at DJ Sanghvi College of Engineering, pursuing DevOps Honours. I enjoy building web applications and exploring how technology can solve real-world problems.",
  },
  {
    label: "What I'm looking for",
    heading: "Ready to build and learn.",
    color: "--pink",
    rotate: 0,
    text: "Exploring software engineering and full-stack development internship opportunities. Particularly interested in building impactful products and experimenting with AI/ML.",
  },
  {
    label: "Words & ideas",
    heading: "Beyond just code.",
    color: "--sky",
    rotate: 0,
    text: "I've contributed to the DJCSI LinkedIn community and co-published Protocol, my college's tech magazine, combining my interests in technology, writing and communication.",
  },
  {
    label: "Beyond the screen",
    heading: "Always curious.",
    color: "--lilac",
    rotate: 0,
    text: "From hackathons and UI/UX design to exploring new technologies, I love stepping outside my comfort zone, collaborating with people and turning ideas into something tangible.",
  },
];

export const SKILL_GROUPS = [
  { name: "Frontend", color: "--mint", items: ["React", "Next.js", "React Native", "TypeScript", "Tailwind CSS", "Framer Motion"] },
  { name: "Backend", color: "--lemon", items: ["Node.js", "Express.js", "MongoDB", "PostgreSQL", "REST APIs", "Flask"] },
  { name: "Languages", color: "--pink", items: ["Python", "Java", "JavaScript", "SQL"] },
  { name: "AI & data", color: "--lilac", items: ["OpenCV", "NumPy", "Pandas", "scikit-learn", "LLM APIs", "RAG"] },
  { name: "Tools", color: "--sky", items: ["Git", "GitHub", "Postman", "Figma", "Canva"] },
];



