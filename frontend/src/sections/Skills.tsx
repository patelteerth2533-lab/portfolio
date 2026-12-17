import { motion, useReducedMotion } from "framer-motion";
import { Card, EmptyState, Section, Skeleton } from "../components/Section";
import { useApi } from "../lib/useApi";
import type { SiteSettings, SkillCategory } from "../lib/types";

export function Skills({ settings }: { settings: SiteSettings | null }) {
  const { data, loading, error } = useApi<SkillCategory[]>("/skills/");
  const reduce = useReducedMotion();

  return (
    <Section id="skills" eyebrow="02 / Skills" title="Technical Skills">
      {loading && (
        <div className="grid gap-6 md:grid-cols-2">
          <Skeleton /> <Skeleton />
        </div>
      )}
      {error && <EmptyState>Skills could not be loaded right now.</EmptyState>}
      {data && data.length === 0 && <EmptyState>Skills will appear here once added.</EmptyState>}
      {data && data.length > 0 && (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.map((cat) => (
            <Card key={cat.id}>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{cat.name}</h3>
              <ul className="mt-5 space-y-4">
                {cat.skills.map((skill) => (
                  <li key={skill.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-700 dark:text-slate-200">{skill.name}</span>
                      {settings?.show_skill_levels && <span className="font-mono text-xs text-slate-500">{skill.level}%</span>}
                    </div>
                    {settings?.show_skill_levels ? (
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10" role="progressbar" aria-valuenow={skill.level} aria-valuemin={0} aria-valuemax={100} aria-label={`${skill.name} proficiency`}>
                        <motion.div
                          className="h-full rounded-full bg-gradient-to-r from-electric to-violet"
                          initial={reduce ? false : { width: 0 }}
                          whileInView={{ width: `${skill.level}%` }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                        />
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      )}
    </Section>
  );
}
