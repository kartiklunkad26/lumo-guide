import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Security skills for builders · lumo.guide",
  description: "Use Lumo skills in your coding assistant to inspect your app, understand security decisions and verify practical improvements.",
  alternates: { canonical: "https://lumo.guide/skills" },
};

export default function Skills() {
  return (
    <main className="min-h-screen bg-(--lumo-bg) text-(--lumo-ink)">
      <div className="mx-auto max-w-5xl px-6 pb-24">
        <nav aria-label="Main navigation" className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c9cec6] py-6">
          <Link href="/" className="text-xl font-semibold tracking-tight"><span className="mr-2 inline-block h-4 w-4 rounded-full bg-amber-400" />lumo.guide</Link>
          <Link href="/learn#journey" className="text-sm font-medium hover:underline">Explore lessons →</Link>
        </nav>
        <header className="py-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Skills for your coding assistant</p>
          <h1 className="mt-4 max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.05em] sm:text-6xl">Make your next security improvement.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-700">Start with your own code. Find a useful fix, understand the principle behind it, and check that it works. No lessons required before you begin.</p>
        </header>
        <section aria-labelledby="repo-readiness-title" className="grid gap-8 rounded-2xl bg-(--lumo-panel-2) p-7 sm:grid-cols-[1fr_auto] sm:p-9">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Mobile apps · Websites · AI agents</p>
            <h2 id="repo-readiness-title" className="mt-4 text-3xl font-semibold tracking-tight">Inspect my app</h2>
            <p className="mt-3 max-w-xl leading-relaxed text-slate-700">Get a prioritized inspection of your repository, with file-specific findings, up to three easy fixes, and clear verification steps. Urgent issues and unknowns stay visible.</p>
            <p className="mt-4 text-sm text-[#355b50]">Free download · Includes instructions, inspection recipes and a report template</p>
          </div>
          <div className="flex flex-col items-start justify-center gap-4">
            <Link href="/skills/repo-readiness" className="rounded-lg bg-(--lumo-accent) px-5 py-3 font-semibold text-white hover:bg-[#285752]">Use this skill →</Link>
            <a href="/downloads/repo-readiness.zip" download className="text-sm font-medium underline underline-offset-4">Download skill ZIP</a>
          </div>
        </section>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-slate-600">The inspection runs through your coding assistant using its existing project access and data handling. Each recommendation explains the security principle, with an optional lesson when you want to go deeper.</p>
      </div>
    </main>
  );
}
