import { MapPin } from "lucide-react";
import { Section, Card } from "../components/Section";
import type { Profile } from "../lib/types";

const DEFAULT_BIO = [
  "I am a Full Stack Developer from Gujarat, India, currently completing my Bachelor of Computer Applications at D.L. Patel Institute. I enjoy turning ideas into complete products, from the interface a user sees to the API and database behind it.",
  "My journey started with the fundamentals of HTML, CSS, and JavaScript, and grew into full stack work with React on the frontend and Python, Django, and Django REST Framework on the backend. Building real projects, including an AI interview preparation platform, an e-commerce site, and a cafe management system, taught me more than any tutorial.",
  "I approach problems by breaking them into clear parts, validating inputs early, and writing code that is easy to maintain. My goal is to join a team where I can contribute to production applications, keep learning, and grow into a strong engineer.",
];

export function About({ profile }: { profile: Profile | null }) {
  const paragraphs = profile?.bio
    ? profile.bio.split(/\n+/).filter(Boolean)
    : DEFAULT_BIO;

  return (
    <Section id="about" eyebrow="01 / About" title="About Me">
      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <div className="space-y-5 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
          {paragraphs.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <Card>
          <h3 className="font-semibold text-slate-900 dark:text-white">Quick facts</h3>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Location</dt>
              <dd className="mt-1 flex items-center gap-2 text-slate-800 dark:text-slate-200">
                <MapPin size={16} aria-hidden="true" /> {profile?.location ?? "Gujarat, India"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Focus</dt>
              <dd className="mt-1 text-slate-800 dark:text-slate-200">Full stack web applications, REST APIs, and AI-powered tools</dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Open to</dt>
              <dd className="mt-1 text-slate-800 dark:text-slate-200">Internships and full-time roles</dd>
            </div>
          </dl>
        </Card>
      </div>
    </Section>
  );
}
