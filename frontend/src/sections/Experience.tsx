import { Briefcase, GraduationCap, Award } from "lucide-react";
import { Card, EmptyState, Section, Skeleton } from "../components/Section";
import { formatMonthYear } from "../lib/format";
import { useApi } from "../lib/useApi";
import type { Achievement, Education as EducationItem, Experience as ExperienceItem, Project } from "../lib/types";

export function Experience() {
  const exp = useApi<ExperienceItem[]>("/experience/");
  const projects = useApi<Project[]>("/projects/");

  return (
    <Section id="experience" eyebrow="04 / Experience" title="Experience">
      {exp.loading && <Skeleton className="h-48" />}

      {exp.data && exp.data.length > 0 && (
        <ol className="relative space-y-8 border-l border-slate-200 pl-8 dark:border-white/10">
          {exp.data.map((item) => (
            <li key={item.id} className="relative">
              <span className="absolute -left-[2.45rem] top-2 flex h-4 w-4 items-center justify-center rounded-full bg-electric ring-4 ring-electric/20" aria-hidden="true" />
              <Card>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{item.title}</h3>
                    <p className="text-electric-400">{item.company}{item.employment_type && ` · ${item.employment_type}`}</p>
                  </div>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {formatMonthYear(item.start_date)} – {item.is_current ? "Present" : formatMonthYear(item.end_date)}
                  </p>
                </div>
                {item.responsibilities.length > 0 && (
                  <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-300">
                    {item.responsibilities.map((r) => <li key={r}>{r}</li>)}
                  </ul>
                )}
                {item.achievements.length > 0 && (
                  <ul className="mt-4 space-y-1 text-sm text-emerald-600 dark:text-emerald-300">
                    {item.achievements.map((a) => <li key={a}>★ {a}</li>)}
                  </ul>
                )}
                {item.technologies.length > 0 && (
                  <p className="mt-4 font-mono text-xs text-slate-500 dark:text-slate-400">{item.technologies.join(" · ")}</p>
                )}
              </Card>
            </li>
          ))}
        </ol>
      )}

      {exp.data && exp.data.length === 0 && (
        <div>
          <p className="mb-6 flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Briefcase size={18} aria-hidden="true" /> Professional roles will appear here. Until then, here is my hands-on development experience through projects.
          </p>
          {projects.loading && <Skeleton className="h-32" />}
          {projects.data && projects.data.length === 0 && <EmptyState>Project experience will appear here.</EmptyState>}
          <div className="grid gap-5 md:grid-cols-2">
            {projects.data?.map((p) => (
              <Card key={p.id}>
                <h3 className="font-semibold text-slate-900 dark:text-white">{p.title}</h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{p.short_description}</p>
                <p className="mt-3 font-mono text-xs text-slate-500 dark:text-slate-400">{p.technologies.join(" · ")}</p>
              </Card>
            ))}
          </div>
        </div>
      )}
      {exp.error && <EmptyState>Experience could not be loaded right now.</EmptyState>}
    </Section>
  );
}

export function Education() {
  const edu = useApi<EducationItem[]>("/education/");
  const ach = useApi<Achievement[]>("/achievements/");

  return (
    <Section id="education" eyebrow="05 / Education" title="Education & Achievements" className="bg-slate-50 dark:bg-navy-900/40">
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <h3 className="mb-4 flex items-center gap-2 text-xl font-semibold text-slate-900 dark:text-white">
            <GraduationCap size={20} className="text-electric" aria-hidden="true" /> Education
          </h3>
          <div className="space-y-4">
            {edu.loading && <Skeleton className="h-32" />}
            {edu.data?.map((e) => (
              <Card key={e.id}>
                <h4 className="text-lg font-semibold text-slate-900 dark:text-white">{e.degree}</h4>
                <p className="mt-1 text-electric-400">{e.institute}</p>
                {e.affiliation && <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Affiliation: {e.affiliation}</p>}
                <p className="mt-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                  {e.end_year ? `Graduation: ${e.end_year}` : "Graduation year: to be updated"}
                </p>
              </Card>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 flex items-center gap-2 text-xl font-semibold text-slate-900 dark:text-white">
            <Award size={20} className="text-violet" aria-hidden="true" /> Certifications & Achievements
          </h3>
          {ach.data && ach.data.length === 0 && <EmptyState>Certifications, hackathons, and courses will be listed here.</EmptyState>}
          <ul className="space-y-4">
            {ach.data?.map((a) => (
              <li key={a.id}>
                <Card>
                  <span className="font-mono text-xs uppercase tracking-wide text-violet">{a.kind_label}</span>
                  <h4 className="mt-1 font-semibold text-slate-900 dark:text-white">{a.title}</h4>
                  {(a.issuer || a.issued_on) && (
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                      {[a.issuer, formatMonthYear(a.issued_on)].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  {a.description && <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{a.description}</p>}
                  {a.credential_url && (
                    <a href={a.credential_url} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm text-electric-400 hover:underline">
                      View credential
                    </a>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}
