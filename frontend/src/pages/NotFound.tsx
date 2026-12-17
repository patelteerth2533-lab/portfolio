import { useEffect } from "react";
import { setPageMeta } from "../lib/seo";

export default function NotFound() {
  useEffect(() => setPageMeta("Page not found | Teerth Patel"), []);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-mono text-electric-400">404</p>
      <h1 className="mt-3 text-4xl font-bold text-white">Page not found</h1>
      <p className="mt-3 max-w-md text-slate-400">The page you are looking for does not exist or has moved.</p>
      <a href="/" className="mt-8 rounded-xl bg-electric px-5 py-3 font-semibold text-white shadow-glow hover:bg-electric-600">
        Back to home
      </a>
    </main>
  );
}
