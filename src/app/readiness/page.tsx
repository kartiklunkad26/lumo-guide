import Link from "next/link";
import { getLesson } from "@/lessons";
import { checks } from "./checks";
import { Checklist } from "./Checklist";

export const metadata = { title: "Production readiness · lumo.guide" };

export default function Readiness() {
  return (
    <main className="min-h-screen bg-(--lumo-bg) text-(--lumo-ink)">
      <div className="mx-auto max-w-3xl px-6 pb-24">
        <nav className="flex justify-between border-b border-[#c9cec6] py-6">
          <Link className="text-xl font-semibold tracking-tight" href="/"><span className="mr-2 inline-block h-4 w-4 rounded-full bg-amber-400" />lumo.guide</Link>
          <Link className="text-sm hover:underline" href="/#journey">Core lessons →</Link>
        </nav>
        <p className="mt-12 text-xs font-semibold uppercase tracking-widest text-[#355b50]">Program 02 · Launch checklist</p>
        <h1 className="mt-3 text-5xl font-semibold tracking-tight">Production readiness</h1>
        <p className="mt-5 text-lg leading-relaxed text-slate-700">Review one project at a time. Mark a check verified only after you’ve tested it. If private data or credentials are exposed, restrict access immediately.</p>
        <Checklist items={checks.map(check => ({...check, lessonTitle: getLesson(check.lesson).title}))} />
        <div className="mt-8 rounded-xl bg-(--lumo-panel-2) p-6">
          <h2 className="text-xl font-semibold">Start with an inspection of your code.</h2>
          <p className="mt-2 leading-relaxed text-slate-700">Use the Inspect my app skill in your coding assistant to find practical fixes and learn the principles behind them.</p>
          <Link href="/skills/repo-readiness" className="mt-4 inline-block font-semibold underline underline-offset-4">Get the skill →</Link>
        </div>
      </div>
    </main>
  );
}
