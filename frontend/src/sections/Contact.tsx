import { CheckCircle2, Github, Linkedin, Mail, AlertCircle } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Section } from "../components/Section";
import { api, ApiError } from "../lib/api";
import type { Profile } from "../lib/types";

type Values = { name: string; email: string; subject: string; message: string; website: string };
type Errors = Partial<Record<keyof Values, string>>;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(v: Values): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Please enter your name.";
  if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
  if (v.subject.trim().length < 3) e.subject = "Subject should be at least 3 characters.";
  if (v.message.trim().length < 10) e.message = "Message should be at least 10 characters.";
  if (v.message.length > 3000) e.message = "Message is too long (max 3000 characters).";
  return e;
}

const EMPTY: Values = { name: "", email: "", subject: "", message: "", website: "" };

export function Contact({ profile }: { profile: Profile | null }) {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [serverMessage, setServerMessage] = useState("");

  const update = (key: keyof Values) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setStatus("error");
      setServerMessage("Please correct the highlighted fields.");
      return;
    }
    setStatus("sending");
    setServerMessage("");
    try {
      await api("/contact/", { method: "POST", json: values });
      setStatus("success");
      setServerMessage("Thanks! Your message has been sent. I will get back to you soon.");
      setValues(EMPTY);
    } catch (err) {
      setStatus("error");
      if (err instanceof ApiError) {
        setErrors(Object.fromEntries(Object.entries(err.fields).map(([k, v]) => [k, v[0]])) as Errors);
        setServerMessage(err.status === 429 ? "Too many messages. Please try again later." : err.message);
      } else {
        setServerMessage("Could not send your message. Check your connection and try again.");
      }
    }
  }

  const field = "mt-2 w-full rounded-xl border bg-white px-4 py-3 text-slate-900 placeholder-slate-400 outline-none transition focus:border-electric focus:ring-2 focus:ring-electric/30 dark:bg-white/[0.04] dark:text-white";
  const borderFor = (k: keyof Values) => (errors[k] ? "border-red-500" : "border-slate-200 dark:border-white/10");

  return (
    <Section id="contact" eyebrow="06 / Contact" title="Let's Work Together">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-6">
          <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
            I am open to internships, full-time roles, and freelance projects. Send a message and I will reply as soon as I can.
          </p>
          <ul className="space-y-4 text-slate-700 dark:text-slate-200">
            <li className="flex items-center gap-3"><Mail size={18} className="text-electric" aria-hidden="true" />
              <a href={`mailto:${profile?.email ?? ""}`} className="hover:text-electric">{profile?.email ?? "Email coming soon"}</a>
            </li>
            {profile?.github_url && (
              <li className="flex items-center gap-3"><Github size={18} className="text-electric" aria-hidden="true" />
                <a href={profile.github_url} target="_blank" rel="noopener noreferrer" className="hover:text-electric">GitHub</a>
              </li>
            )}
            {profile?.linkedin_url && (
              <li className="flex items-center gap-3"><Linkedin size={18} className="text-electric" aria-hidden="true" />
                <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="hover:text-electric">LinkedIn</a>
              </li>
            )}
          </ul>
        </div>

        <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-white/[0.03] sm:p-8" aria-describedby="form-status">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="text-sm font-medium text-slate-700 dark:text-slate-200">Name</label>
              <input id="name" name="name" autoComplete="name" value={values.name} onChange={update("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} className={`${field} ${borderFor("name")}`} />
              {errors.name && <p id="name-error" className="mt-1 text-xs text-red-500">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="email" className="text-sm font-medium text-slate-700 dark:text-slate-200">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" value={values.email} onChange={update("email")} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} className={`${field} ${borderFor("email")}`} />
              {errors.email && <p id="email-error" className="mt-1 text-xs text-red-500">{errors.email}</p>}
            </div>
          </div>
          <div className="mt-5">
            <label htmlFor="subject" className="text-sm font-medium text-slate-700 dark:text-slate-200">Subject</label>
            <input id="subject" name="subject" value={values.subject} onChange={update("subject")} aria-invalid={!!errors.subject} aria-describedby={errors.subject ? "subject-error" : undefined} className={`${field} ${borderFor("subject")}`} />
            {errors.subject && <p id="subject-error" className="mt-1 text-xs text-red-500">{errors.subject}</p>}
          </div>
          <div className="mt-5">
            <label htmlFor="message" className="text-sm font-medium text-slate-700 dark:text-slate-200">Message</label>
            <textarea id="message" name="message" rows={6} value={values.message} onChange={update("message")} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-error" : undefined} className={`${field} ${borderFor("message")} resize-y`} />
            {errors.message && <p id="message-error" className="mt-1 text-xs text-red-500">{errors.message}</p>}
          </div>

          {/* Honeypot: hidden from people and screen readers, bots often fill it. */}
          <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input id="website" name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={update("website")} />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button type="submit" disabled={status === "sending"} className="rounded-xl bg-electric px-6 py-3 font-semibold text-white shadow-glow transition hover:bg-electric-600 disabled:cursor-not-allowed disabled:opacity-60">
              {status === "sending" ? "Sending..." : "Send Message"}
            </button>
          </div>

          <div id="form-status" role="status" aria-live="polite" className="mt-4 min-h-[1.5rem]">
            {status === "success" && (
              <p className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400"><CheckCircle2 size={16} aria-hidden="true" /> {serverMessage}</p>
            )}
            {status === "error" && serverMessage && (
              <p className="flex items-center gap-2 text-sm text-red-500"><AlertCircle size={16} aria-hidden="true" /> {serverMessage}</p>
            )}
          </div>
        </form>
      </div>
    </Section>
  );
}
