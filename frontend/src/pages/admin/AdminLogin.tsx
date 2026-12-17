import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError } from "../../lib/api";
import { setPageMeta } from "../../lib/seo";

export default function AdminLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setPageMeta("Admin login | Teerth Patel");
    api<{ is_staff: boolean }>("/auth/me/")
      .then((me) => me.is_staff && navigate("/admin/dashboard", { replace: true }))
      .catch(() => undefined);
  }, [navigate]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/auth/login/", { method: "POST", json: { username, password } });
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const input = "mt-2 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white outline-none focus:border-electric focus:ring-2 focus:ring-electric/30";

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/[0.03] p-8 shadow-xl">
        <h1 className="text-2xl font-bold text-white">Admin sign in</h1>
        <p className="mt-1 text-sm text-slate-400">Restricted to portfolio administrators.</p>

        <label htmlFor="username" className="mt-6 block text-sm text-slate-200">Username</label>
        <input id="username" autoComplete="username" required value={username} onChange={(e) => setUsername(e.target.value)} className={input} />

        <label htmlFor="password" className="mt-4 block text-sm text-slate-200">Password</label>
        <input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={input} />

        <div role="alert" aria-live="assertive" className="mt-4 min-h-[1.25rem] text-sm text-red-400">{error}</div>

        <button type="submit" disabled={loading} className="mt-2 w-full rounded-xl bg-electric py-3 font-semibold text-white hover:bg-electric-600 disabled:opacity-60">
          {loading ? "Signing in..." : "Sign in"}
        </button>
        <a href="/" className="mt-4 block text-center text-sm text-slate-400 hover:text-white">Back to portfolio</a>
      </form>
    </main>
  );
}
