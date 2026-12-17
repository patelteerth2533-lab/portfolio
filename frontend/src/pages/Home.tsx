import { useEffect } from "react";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { About } from "../sections/About";
import { Contact } from "../sections/Contact";
import { Hero } from "../sections/Hero";
import { Projects } from "../sections/Projects";
import { Skills } from "../sections/Skills";
import { Education, Experience } from "../sections/Experience";
import { useApi } from "../lib/useApi";
import { setPageMeta } from "../lib/seo";
import type { Profile, SiteSettings } from "../lib/types";

export default function Home() {
  const profile = useApi<Profile>("/profile/");
  const settings = useApi<SiteSettings>("/site-settings/");

  useEffect(() => {
    setPageMeta(
      settings.data?.seo_title ?? "Teerth Patel | Full Stack Developer",
      settings.data?.meta_description,
    );
  }, [settings.data]);

  return (
    <div className="min-h-screen">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-electric focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Navbar />
      <main id="main">
        <Hero profile={profile.data} />
        <About profile={profile.data} />
        <Skills settings={settings.data} />
        <Projects />
        <Experience />
        <Education />
        <Contact profile={profile.data} />
      </main>
      <Footer profile={profile.data} />
    </div>
  );
}
