import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Github, Star } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState, Skeleton, Section } from "../components/Section";
import { initials } from "../lib/format";
import { useApi } from "../lib/useApi";
import type { Project, ProjectCategory } from "../lib/types";

const FILTERS: { value: "all" | ProjectCategory; label: string }[] = [
  { value: "all", label: "All" },
  { value: "full_stack", label: "Full Stack" },
  { value: "frontend", label: "Frontend" },
  { value: "backend", label: "Backend" },
  { value: "ai_automation", label: "AI / Automation" },
];

const STATUS_STYLES: Record<Project["status"], string> = {
  completed: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
  in_progress: "bg-amber-500/15 text-amber-600 dark:text-amber-300",
  planned: "bg-slate-500/15 text-slate-600 dark:text-slate-300",
};

export function Projects() {
  const { data, loading, error } = useApi<Project[]>("/projects/");
  const [filter, setFilter] = useState<"all" | ProjectCategory>("all");

  const visible = useMemo(
    () => (data ?? []).filter((p) => filter === "all" || p.category === filter),
    [data, filter],
  );

  return (
    <Section id="projects" eyebrow="03 / Projects" title="Featured Projects">
      <div role="group" aria-label="Filter projects" className="mb-10 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              filter === f.value
                ? "bg-electric text-white shadow-glow"
                : "border border-slate-200 text-slate-600 hover:border-electric hover:text-electric dark:border-white/15 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton className="h-96" /> <Skeleton className="h-96" />
        </div>
      )}
      {error && <EmptyState>Projects could not be loaded right now.</EmptyState>}
      {data && visible.length === 0 && !loading && <EmptyState>No projects in this category yet.</EmptyState>}

      <motion.div layout className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((p) => (
            <motion.article
              key={p.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:border-electric/40 hover:shadow-lg dark:border-white/10 dark:bg-white/[0.03]"
            >
              <div className="relative flex aspect-video items-center justify-center bg-gradient-to-br from-electric/25 via-navy-800 to-violet/25">
                {p.thumbnail_url ? (
                  <img src={p.thumbnail_url} alt={`${p.title} screenshot`} loading="lazy" width={640} height={360} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-4xl font-extrabold text-white/80" aria-hidden="true">{initials(p.title)}</span>
                )}
                {p.is_featured && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/50 px-2.5 py-1 text-xs text-white backdrop-blur">
                    <Star size={12} aria-hidden="true" /> Featured
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLES[p.status]}`}>{p.status_label}</span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{p.category_label}</span>
                </div>
                <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{p.short_description}</p>

                {p.key_features.length > 0 && (
                  <ul className="mt-4 space-y-1 text-sm text-slate-600 dark:text-slate-300">
                    {p.key_features.slice(0, 3).map((f) => (
                      <li key={f} className="flex gap-2"><span className="text-electric" aria-hidden="true">›</span>{f}</li>
                    ))}
                  </ul>
                )}

                {p.technologies.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
                    {p.technologies.map((t) => (
                      <li key={t} className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-700 dark:bg-white/5 dark:text-slate-300">{t}</li>
                    ))}
                  </ul>
                )}

                <div className="mt-auto flex flex-wrap gap-2 pt-6">
                  {p.github_url && (
                    <a href={p.github_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:border-electric hover:text-electric dark:border-white/15 dark:text-slate-200">
                      <Github size={16} aria-hidden="true" /> GitHub
                    </a>
                  )}
                  {p.live_url && (
                    <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg bg-electric px-3.5 py-2 text-sm font-medium text-white transition hover:bg-electric-600">
                      <ExternalLink size={16} aria-hidden="true" /> Live Demo
                    </a>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </Section>
  );
}
