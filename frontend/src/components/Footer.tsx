import { ArrowUp, Github, Linkedin, Mail } from "lucide-react";
import { NAV_LINKS } from "../lib/constants";
import type { Profile } from "../lib/types";

export function Footer({ profile }: { profile: Profile | null }) {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-slate-200 bg-white px-5 py-12 dark:border-white/10 dark:bg-navy-900 sm:px-8">
      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-3">
        <div>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-electric to-violet font-bold text-white">TP</div>
          <p className="mt-4 max-w-xs text-sm text-slate-600 dark:text-slate-400">
            Full Stack Developer building modern, scalable, and user-focused web applications.
          </p>
        </div>

        <nav aria-label="Footer">
          <h3 className="font-semibold text-slate-900 dark:text-white">Navigate</h3>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="text-slate-600 hover:text-electric dark:text-slate-400 dark:hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h3 className="font-semibold text-slate-900 dark:text-white">Connect</h3>
          <div className="mt-3 flex gap-3">
            {profile?.github_url && (
              <a href={profile.github_url} target="_blank" rel="noopener noreferrer" aria-label="GitHub" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10">
                <Github size={18} />
              </a>
            )}
            {profile?.linkedin_url && (
              <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10">
                <Linkedin size={18} />
              </a>
            )}
            {profile?.email && (
              <a href={`mailto:${profile.email}`} aria-label="Email" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10">
                <Mail size={18} />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-sm text-slate-500 dark:border-white/10 sm:flex-row">
        <p>© {year} Teerth Patel. All rights reserved.</p>
        <a href="#home" className="inline-flex items-center gap-2 hover:text-electric dark:hover:text-white">
          <ArrowUp size={16} aria-hidden="true" /> Back to top
        </a>
      </div>
    </footer>
  );
}
