import Shell from "@/components/Shell";
import Hero from "@/components/Hero";
import About from "@/components/About";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import Contact from "@/components/Contact";
import { getProjects, getSettings } from "@/lib/data";

// Rebuilt at most every 5 minutes. Saving anything in /admin refreshes it immediately.
export const revalidate = 300;

export default async function Home() {
  const [projects, settings] = await Promise.all([getProjects(), getSettings()]);
  return (
    <Shell>
      <Hero settings={settings} />
      <About settings={settings} />
      <Projects projects={projects} />
      <Skills projectNames={projects.map((p) => p.title)} settings={settings} />
      <Contact settings={settings} />
    </Shell>
  );
}
