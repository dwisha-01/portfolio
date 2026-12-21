export type Status = "building" | "shipped" | "paused";

export interface Project {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  tags: string[];
  status: Status;
  featured: boolean;
  published: boolean;
  liveUrl: string;
  repoUrl: string;
  cover: string;
  order: number;
  createdAt: string;
}

export type ProjectInput = Omit<Project, "id" | "order" | "createdAt">;

export interface Settings {
  github: string;
  linkedin: string;
  email: string;
  resumeUrl: string;
  resumeImage: string;
  openToWork: boolean;
  nowBuilding: string;
}

export interface Message {
  id: string;
  email: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export const STATUS_LABEL: Record<Status, string> = {
  building: "in progress",
  shipped: "shipped",
  paused: "paused",
};
