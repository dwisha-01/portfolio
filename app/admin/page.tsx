import AdminApp from "./AdminApp";
import { getMessages, getProjects, getSettings } from "@/lib/data";
import { hasDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [projects, messages, settings] = await Promise.all([
    getProjects({ includeDrafts: true }),
    getMessages(),
    getSettings(),
  ]);
  return <AdminApp initialProjects={projects} initialMessages={messages} initialSettings={settings} dbReady={hasDb} />;
}
