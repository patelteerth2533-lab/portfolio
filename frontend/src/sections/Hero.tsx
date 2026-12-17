import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Download, Github, Linkedin, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { resumeDownloadUrl } from "../lib/api";
import { initials } from "../lib/format";
import type { Profile } from "../lib/types";

const HIGHLIGHTS = ["React.js", "Django REST Framework", "REST APIs", "Tailwind CSS", "PostgreSQL & SQLite"];

export function Hero({ profile }: { profile: Profile | null }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % HIGHLIGHTS.length), 2400);
    return () => clearInterval(id);
  }, [reduce]);

  const name = profile?.name ?? "Teerth Patel";

  return (
    <section id="home" aria-labelledby="hero-title" className="relative overflow-hidden px-5 pb-20 pt-32 sm:px-8 lg:pt-40">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-electric/20 blur-3xl dark:bg-electric/25" aria-hidden="true" />
      <div className="pointer-events-none absolute right-0 top-40 h-72 w-72 rounded-full bg-violet/15 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <motion.div initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="font-mono text-sm text-electric-400">Hello, welcome</p>
          <h1 id="hero-title" className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-6xl">
            Hi, I'm <span className="bg-gradient-to-r from-electric to-violet bg-clip-text text-transparent">{name}.</span>
          </h1>
          <p className="mt-4 text-xl font-semibold text-slate-700 dark:text-slate-200">{profile?.title ?? "Full Stack Developer"}</p>
          <p className="mt-3 max-w-xl text-lg text-slate-600 dark:text-slate-400">
            {profile?.tagline ?? "I build modern, scalable, and user-focused web applications."}
          </p>

          <div className="mt-6 flex h-8 items-center gap-2 font-mono text-sm text-slate-500 dark:text-slate-400" aria-live="off">
            <span>Working with</span>
            <span className="relative inline-flex min-w-[12rem] overflow-hidden rounded-md border border-electric/30 bg-electric/10 px-2 py-0.5 text-electric-400">
              <AnimatePresence mode="wait">
                <motion.span
                  key={HIGHLIGHTS[index]}
                  initial={reduce ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                >
                  {HIGHLIGHTS[index]}
                </motion.span>
              </AnimatePresence>
            </span>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#projects" className="rounded-xl bg-electric px-5 py-3 font-semibold text-white shadow-glow transition hover:bg-electric-600">
              View My Projects
            </a>
            <a href={resumeDownloadUrl} className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-800 transition hover:border-electric hover:text-electric dark:border-white/20 dark:text-white dark:hover:border-electric-400">
              <Download size={18} aria-hidden="true" /> Download Resume
            </a>
            <a href="#contact" className="inline-flex items-center gap-2 rounded-xl px-5 py-3 font-semibold text-slate-700 transition hover:text-electric dark:text-slate-200 dark:hover:text-electric-400">
              <Mail size={18} aria-hidden="true" /> Contact Me
            </a>
          </div>

          <div className="mt-8 flex gap-3">
            {profile?.github_url && (
              <a href={profile.github_url} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:text-electric dark:border-white/10 dark:text-slate-300">
                <Github size={18} />
              </a>
            )}
            {profile?.linkedin_url && (
              <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="rounded-lg border border-slate-200 p-2.5 text-slate-600 transition hover:text-electric dark:border-white/10 dark:text-slate-300">
                <Linkedin size={18} />
              </a>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mx-auto w-full max-w-sm"
        >
          <div className="relative aspect-square rounded-3xl border border-slate-200 bg-gradient-to-br from-electric/20 via-navy-800/40 to-violet/20 p-1.5 shadow-glow dark:border-white/10">
            <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-[1.25rem] bg-white dark:bg-navy-900">
              {profile?.profile_image ? (
                <img src={profile.profile_image} alt={`Portrait of ${name}`} width={400} height={400} className="h-full w-full object-cover" loading="eager" />
              ) : (
                <div className="text-center" aria-label="Profile photo placeholder">
                  <span className="text-6xl font-extrabold bg-gradient-to-br from-electric to-violet bg-clip-text text-transparent">{initials(name)}</span>
                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Add your photo in the admin dashboard</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
