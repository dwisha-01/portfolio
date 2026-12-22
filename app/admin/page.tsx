import AdminApp from "./AdminApp";
import { getMessages, getProjects, getSettings } from "@/lib/data";
import { checkDb, hasDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [db, projects, messages, settings] = await Promise.all([
    checkDb(),
    getProjects({ includeDrafts: true }),
    getMessages(),
    getSettings(),
  ]);
  return <AdminApp initialProjects={projects} initialMessages={messages} initialSettings={settings} dbReady={hasDb && db.ok} dbError={db.error} />;
}
