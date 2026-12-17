import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError } from "../../lib/api";
import { setPageMeta } from "../../lib/seo";
import { useApi } from "../../lib/useApi";
import type { ContactMessage, Profile, Project, SkillCategory } from "../../lib/types";

type Tab = "overview" | "profile" | "projects" | "skills" | "messages" | "resume";
const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "profile", label: "Profile" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "messages", label: "Messages" },
  { id: "resume", label: "Resume" },
];

const input = "mt-1 w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white outline-none focus:border-electric";
const btn = "rounded-lg px-3 py-1.5 text-sm font-medium transition disabled:opacity-50";
const btnPrimary = `${btn} bg-electric text-white hover:bg-electric-600`;
const btnGhost = `${btn} border border-white/15 text-slate-200 hover:border-electric`;
const btnDanger = `${btn} border border-red-500/40 text-red-400 hover:bg-red-500/10`;

function Panel({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

function Notice({ msg }: { msg: { type: "ok" | "err"; text: string } | null }) {
  if (!msg) return null;
  return (
    <p role="status" className={`mb-4 rounded-lg px-4 py-2 text-sm ${msg.type === "ok" ? "bg-emerald-500/10 text-emerald-300" : "bg-red-500/10 text-red-300"}`}>
      {msg.text}
    </p>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const messages = useApi<ContactMessage[]>(authed ? "/admin/contact-messages/" : null);
  const projects = useApi<Project[]>(authed ? "/admin/projects/" : null);
  const categories = useApi<SkillCategory[]>(authed ? "/admin/skill-categories/" : null);

  useEffect(() => {
    setPageMeta("Admin dashboard | Teerth Patel");
    api<{ is_staff: boolean }>("/auth/me/")
      .then((me) => (me.is_staff ? setAuthed(true) : navigate("/admin", { replace: true })))
      .catch(() => navigate("/admin", { replace: true }));
  }, [navigate]);

  const flash = useCallback((type: "ok" | "err", text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  }, []);

  async function logout() {
    await api("/auth/logout/", { method: "POST" }).catch(() => undefined);
    navigate("/admin", { replace: true });
  }

  if (!authed) {
    return <main className="flex min-h-screen items-center justify-center text-slate-400">Checking session...</main>;
  }

  const unread = messages.data?.filter((m) => !m.is_read).length ?? 0;

  return (
    <div className="min-h-screen">
      <header className="border-b border-white/10 bg-navy-900/60 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <p className="font-semibold text-white">Portfolio admin</p>
            <a href="/" className="text-xs text-slate-400 hover:text-electric-400">View public site</a>
          </div>
          <button type="button" onClick={logout} className={btnGhost}>Log out</button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-8">
        <nav aria-label="Admin sections" className="mb-8 flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button key={t.id} type="button" aria-current={tab === t.id ? "page" : undefined} onClick={() => setTab(t.id)}
              className={`rounded-full px-4 py-2 text-sm ${tab === t.id ? "bg-electric text-white" : "border border-white/10 text-slate-300 hover:border-electric"}`}>
              {t.label}
              {t.id === "messages" && unread > 0 && <span className="ml-2 rounded-full bg-red-500 px-2 text-xs text-white">{unread}</span>}
            </button>
          ))}
        </nav>

        <Notice msg={notice} />

        {tab === "overview" && (
          <div className="grid gap-5 sm:grid-cols-3">
            <Stat label="Unread messages" value={unread} />
            <Stat label="Projects" value={projects.data?.length ?? "–"} />
            <Stat label="Skill categories" value={categories.data?.length ?? "–"} />
          </div>
        )}
        {tab === "profile" && <ProfileForm onSaved={() => flash("ok", "Profile saved.")} onError={(m) => flash("err", m)} />}
        {tab === "projects" && (
          <ProjectsAdmin projects={projects.data} reload={projects.reload} flash={flash} />
        )}
        {tab === "skills" && (
          <SkillsAdmin categories={categories.data} reload={categories.reload} flash={flash} />
        )}
        {tab === "messages" && (
          <MessagesAdmin messages={messages.data} reload={messages.reload} flash={flash} />
        )}
        {tab === "resume" && <ResumeAdmin flash={flash} />}
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <p className="text-sm text-slate-400">{label}</p>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
    </div>
  );
}

function errorText(err: unknown) {
  return err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
}

function ProfileForm({ onSaved, onError }: { onSaved: () => void; onError: (m: string) => void }) {
  const { data, loading } = useApi<Profile>("/admin/profile/");
  const [form, setForm] = useState<Partial<Profile>>({});
  const [photo, setPhoto] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  if (loading || !data) return <p className="text-slate-400">Loading profile...</p>;

  const set = (k: keyof Profile) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function save(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const body = new FormData();
      const { profile_image: _ignored, ...fields } = form as Profile;
      Object.entries(fields).forEach(([k, v]) => v !== undefined && body.append(k, String(v)));
      if (photo) body.append("profile_image", photo);
      await api("/admin/profile/", { method: "PATCH", body });
      onSaved();
    } catch (err) {
      onError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Panel title="Personal information">
      <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
        {(["name", "title", "location", "email", "github_url", "linkedin_url"] as const).map((k) => (
          <label key={k} className="text-sm text-slate-300">
            {k.replace(/_/g, " ")}
            <input className={input} value={(form[k] as string) ?? ""} onChange={set(k)} />
          </label>
        ))}
        <label className="text-sm text-slate-300 sm:col-span-2">
          Tagline
          <input className={input} value={form.tagline ?? ""} onChange={set("tagline")} />
        </label>
        <label className="text-sm text-slate-300 sm:col-span-2">
          About me (separate paragraphs with blank lines)
          <textarea rows={8} className={input} value={form.bio ?? ""} onChange={set("bio")} />
        </label>
        <label className="text-sm text-slate-300">
          Profile photo (JPEG, PNG, or WebP, max 5 MB)
          <input type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block text-sm text-slate-300" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} />
        </label>
        <div className="sm:col-span-2">
          <button type="submit" disabled={saving} className={btnPrimary}>{saving ? "Saving..." : "Save profile"}</button>
        </div>
      </form>
    </Panel>
  );
}

function ProjectsAdmin({ projects, reload, flash }: { projects: Project[] | null; reload: () => void; flash: (t: "ok" | "err", m: string) => void }) {
  const [draft, setDraft] = useState({ title: "", short_description: "", category: "full_stack", status: "completed", github_url: "", live_url: "", technologies: "" });

  async function create(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/admin/projects/", {
        method: "POST",
        json: {
          ...draft,
          technologies: draft.technologies.split(",").map((t) => t.trim()).filter(Boolean),
        },
      });
      setDraft({ ...draft, title: "", short_description: "", github_url: "", live_url: "", technologies: "" });
      flash("ok", "Project added.");
      reload();
    } catch (err) {
      flash("err", errorText(err));
    }
  }

  async function patch(slug: string, json: object, okText: string) {
    try {
      await api(`/admin/projects/${slug}/`, { method: "PATCH", json });
      flash("ok", okText);
      reload();
    } catch (err) {
      flash("err", errorText(err));
    }
  }

  async function uploadThumb(slug: string, file: File) {
    const body = new FormData();
    body.append("thumbnail", file);
    try {
      await api(`/admin/projects/${slug}/`, { method: "PATCH", body });
      flash("ok", "Thumbnail uploaded.");
      reload();
    } catch (err) {
      flash("err", errorText(err));
    }
  }

  async function remove(slug: string) {
    if (!window.confirm("Delete this project? This cannot be undone.")) return;
    try {
      await api(`/admin/projects/${slug}/`, { method: "DELETE" });
      flash("ok", "Project deleted.");
      reload();
    } catch (err) {
      flash("err", errorText(err));
    }
  }

  return (
    <div className="space-y-6">
      <Panel title="Add project">
        <form onSubmit={create} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm text-slate-300">Title<input required className={input} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
          <label className="text-sm text-slate-300">Short description<input required className={input} value={draft.short_description} onChange={(e) => setDraft({ ...draft, short_description: e.target.value })} /></label>
          <label className="text-sm text-slate-300">Category
            <select className={input} value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
              <option value="full_stack">Full Stack</option><option value="frontend">Frontend</option>
              <option value="backend">Backend</option><option value="ai_automation">AI / Automation</option>
            </select>
          </label>
          <label className="text-sm text-slate-300">Status
            <select className={input} value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>
              <option value="completed">Completed</option><option value="in_progress">In Development</option><option value="planned">Planned</option>
            </select>
          </label>
          <label className="text-sm text-slate-300">GitHub URL<input type="url" className={input} value={draft.github_url} onChange={(e) => setDraft({ ...draft, github_url: e.target.value })} /></label>
          <label className="text-sm text-slate-300">Live demo URL<input type="url" className={input} value={draft.live_url} onChange={(e) => setDraft({ ...draft, live_url: e.target.value })} /></label>
          <label className="text-sm text-slate-300 sm:col-span-2">Technologies (comma separated)<input className={input} value={draft.technologies} onChange={(e) => setDraft({ ...draft, technologies: e.target.value })} /></label>
          <div className="sm:col-span-2"><button type="submit" className={btnPrimary}>Add project</button></div>
        </form>
      </Panel>

      <Panel title={`Projects (${projects?.length ?? 0})`}>
        <ul className="divide-y divide-white/10">
          {projects?.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="min-w-0">
                <p className="font-medium text-white">{p.title}</p>
                <p className="text-xs text-slate-400">{p.category_label} · {p.status_label} · {p.is_visible ? "Visible" : "Hidden"}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className={`${btnGhost} cursor-pointer`}>
                  Thumbnail
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadThumb(p.slug, e.target.files[0])} />
                </label>
                <button type="button" className={btnGhost} onClick={() => patch(p.slug, { is_visible: !p.is_visible }, "Visibility updated.")}>
                  {p.is_visible ? "Hide" : "Show"}
                </button>
                <button type="button" className={btnDanger} onClick={() => remove(p.slug)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}

function SkillsAdmin({ categories, reload, flash }: { categories: SkillCategory[] | null; reload: () => void; flash: (t: "ok" | "err", m: string) => void }) {
  const [newCategory, setNewCategory] = useState("");
  const [newSkill, setNewSkill] = useState<Record<number, string>>({});

  async function run(fn: () => Promise<unknown>, okText: string) {
    try {
      await fn();
      flash("ok", okText);
      reload();
    } catch (err) {
      flash("err", errorText(err));
    }
  }

  return (
    <div className="space-y-6">
      <Panel
        title="Skill categories"
        action={
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(() => api("/admin/skill-categories/", { method: "POST", json: { name: newCategory } }), "Category added."); setNewCategory(""); }}>
            <input aria-label="New category name" className={`${input} mt-0 w-48`} value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
            <button type="submit" className={btnPrimary}>Add category</button>
          </form>
        }
      >
        <div className="grid gap-5 md:grid-cols-2">
          {categories?.map((c) => (
            <div key={c.id} className="rounded-xl border border-white/10 p-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-white">{c.name}</h3>
                <button type="button" className={btnDanger} onClick={() => window.confirm(`Delete category "${c.name}" and its skills?`) && run(() => api(`/admin/skill-categories/${c.id}/`, { method: "DELETE" }), "Category deleted.")}>Delete</button>
              </div>
              <ul className="mt-3 space-y-2">
                {c.skills.map((s) => (
                  <li key={s.id} className="flex items-center justify-between text-sm text-slate-300">
                    <span>{s.name}</span>
                    <button type="button" className="text-xs text-red-400 hover:underline" onClick={() => run(() => api(`/admin/skills/${s.id}/`, { method: "DELETE" }), "Skill removed.")}>Remove</button>
                  </li>
                ))}
              </ul>
              <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); const name = newSkill[c.id]?.trim(); if (!name) return; run(() => api("/admin/skills/", { method: "POST", json: { category: c.id, name, level: 0 } }), "Skill added."); setNewSkill({ ...newSkill, [c.id]: "" }); }}>
                <input aria-label={`New skill for ${c.name}`} placeholder="Add skill" className={`${input} mt-0`} value={newSkill[c.id] ?? ""} onChange={(e) => setNewSkill({ ...newSkill, [c.id]: e.target.value })} />
                <button type="submit" className={btnGhost}>Add</button>
              </form>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

function MessagesAdmin({ messages, reload, flash }: { messages: ContactMessage[] | null; reload: () => void; flash: (t: "ok" | "err", m: string) => void }) {
  async function markRead(m: ContactMessage) {
    try {
      await api(`/admin/contact-messages/${m.id}/`, { method: "PATCH", json: { is_read: !m.is_read } });
      reload();
    } catch (err) {
      flash("err", errorText(err));
    }
  }

  async function remove(m: ContactMessage) {
    if (!window.confirm("Delete this message?")) return;
    try {
      await api(`/admin/contact-messages/${m.id}/`, { method: "DELETE" });
      flash("ok", "Message deleted.");
      reload();
    } catch (err) {
      flash("err", errorText(err));
    }
  }

  return (
    <Panel title={`Contact messages (${messages?.length ?? 0})`}>
      {messages?.length === 0 && <p className="text-slate-400">No messages yet.</p>}
      <ul className="space-y-4">
        {messages?.map((m) => (
          <li key={m.id} className={`rounded-xl border p-4 ${m.is_read ? "border-white/10" : "border-electric/50 bg-electric/5"}`}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-white">{m.subject}</p>
                <p className="text-xs text-slate-400">{m.name} · <a className="hover:text-electric-400" href={`mailto:${m.email}`}>{m.email}</a> · {new Date(m.created_at).toLocaleString()}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className={btnGhost} onClick={() => markRead(m)}>{m.is_read ? "Mark unread" : "Mark read"}</button>
                <button type="button" className={btnDanger} onClick={() => remove(m)}>Delete</button>
              </div>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm text-slate-300">{m.message}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function ResumeAdmin({ flash }: { flash: (t: "ok" | "err", m: string) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function upload(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("is_active", "true");
      await api("/admin/resume/", { method: "POST", body });
      flash("ok", "Resume uploaded and set as active.");
      setFile(null);
    } catch (err) {
      flash("err", errorText(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Panel title="Resume (PDF)">
      <p className="mb-4 text-sm text-slate-400">The newest uploaded PDF becomes the active resume served by the Download Resume buttons.</p>
      <form onSubmit={upload} className="flex flex-wrap items-center gap-3">
        <input type="file" accept="application/pdf" aria-label="Resume PDF" onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="text-sm text-slate-300" />
        <button type="submit" disabled={!file || busy} className={btnPrimary}>{busy ? "Uploading..." : "Upload resume"}</button>
      </form>
    </Panel>
  );
}
