import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

interface SectionProps {
  id: string;
  eyebrow?: string;
  title: string;
  children: ReactNode;
  className?: string;
}

/** Shared section wrapper with heading, anchor offset for the sticky navbar. */
export function Section({ id, eyebrow, title, children, className = "" }: SectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`scroll-mt-24 px-5 py-20 sm:px-8 lg:py-28 ${className}`}>
      <div className="mx-auto max-w-6xl">
        <Reveal>
          {eyebrow && <p className="font-mono text-sm text-electric-400">{eyebrow}</p>}
          <h2 id={`${id}-title`} className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {title}
          </h2>
          <div className="mt-3 h-1 w-14 rounded-full bg-gradient-to-r from-electric to-violet" aria-hidden="true" />
        </Reveal>
        <div className="mt-12">{children}</div>
      </div>
    </section>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`rounded-2xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-white/10 dark:bg-white/[0.03] ${className}`}
    >
      {children}
    </div>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-white/15 dark:text-slate-400">
      {children}
    </p>
  );
}

export function Skeleton({ className = "h-40" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-200 dark:bg-white/5 ${className}`} aria-hidden="true" />;
}
