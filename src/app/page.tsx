import Link from "next/link";
import { JourneyList } from "@/components/JourneyList";
import { LESSONS } from "@/lessons";
import { PRIMARY_JOURNEY as core } from "@/lessons/journeys";
import { checks } from "./readiness/checks";

const principles: Record<string, string> = {
  "short-lived-credentials": "Limit how long a copied key can grant access. See what happens when a temporary credential expires.",
  "prompt-injection": "Separate instructions from untrusted content. See how a customer message can mislead an AI assistant.",
  "denial-of-wallet": "Bound the cost of a public feature. Follow a single request from a chat box to a paid service.",
  "least-privilege-for-coding-agents": "Give each tool only the access its task requires. Keep a coding assistant away from production data.",
  "agent-identity": "Give each service its own identity so you can trace its actions and revoke its access independently.",
};

export default function Home() {
  const rows = core.lessons.map((lesson) => ({
    ...lesson, promise: principles[lesson.id] ?? lesson.promise,
    sceneCount: LESSONS[lesson.id]?.scenes.length ?? 0,
  }));
  return (
    <main id="baseline" className="min-h-screen bg-(--lumo-bg) text-(--lumo-ink)">
      <div className="mx-auto max-w-5xl px-6 pb-24">
        <nav className="flex items-center justify-between border-b border-[#c9cec6] py-6">
          <span className="text-xl font-semibold tracking-tight"><span className="mr-2 inline-block h-4 w-4 rounded-full bg-amber-400" />lumo.guide</span>
          <div className="flex items-center gap-5 text-sm font-medium">
            <Link href="/skills" className="hover:underline">Skills</Link>
            <Link href="/readiness" className="hover:underline">Launch checklist →</Link>
          </div>
        </nav>
        <header className="py-10 sm:py-14">
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.05em] sm:text-6xl">Security for builders</h1>
          <p className="mt-4 text-lg text-slate-700">Learn how safeguards work or check your website, app or AI agent before launch.</p>
        </header>
        <div className="grid gap-5 sm:grid-cols-2">
          <a href="#journey" className="flex flex-col rounded-2xl bg-(--lumo-accent) p-7 text-white hover:bg-[#285752]">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#bde1cf]">Program 01 · {rows.length} visual lessons</span>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight">{core.name}</h2>
            <p className="mt-3 mb-7 leading-relaxed text-[#ecf3ee]">{core.outcome}</p>
            <span className="mt-auto font-semibold">Explore lessons ↓</span>
          </a>
          <Link href="/readiness" className="flex flex-col rounded-2xl bg-(--lumo-panel-2) p-7 hover:bg-[#c9ded2]">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Program 02 · {checks.length} questions</span>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight">Production readiness</h2>
            <p className="mt-3 mb-7 leading-relaxed text-slate-700">Review access, private data, vendors, actions and costs. Choose a fix and check that it works.</p>
            <span className="mt-auto font-semibold">Start the checklist →</span>
          </Link>
        </div>
        <section aria-labelledby="skill-heading" className="mt-5 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#c9cec6] bg-(--lumo-panel) p-7">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Apply it to your own code</p>
            <h2 id="skill-heading" className="mt-3 text-2xl font-semibold tracking-tight">Inspect my app</h2>
            <p className="mt-2 leading-relaxed text-slate-700">Get practical security fixes for your mobile app, website or AI agent, with explanations and checks. Start directly in your coding assistant.</p>
          </div>
          <Link href="/skills/repo-readiness" className="rounded-lg bg-(--lumo-accent) px-5 py-3 font-semibold text-white hover:bg-[#285752]">Get the skill →</Link>
        </section>
        <section id="journey" className="mt-12 scroll-mt-6 border-t border-[#c9cec6] pt-8">
          <h2 className="text-3xl font-semibold tracking-tight">{core.name}</h2>
          <JourneyList lessons={rows} />
        </section>
      </div>
    </main>
  );
}
