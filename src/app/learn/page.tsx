import Link from "next/link";
import { JourneyList } from "@/components/JourneyList";
import { LESSONS } from "@/lessons";
import { PRIMARY_JOURNEY as core, INTERMEDIATE_JOURNEY as intermediate } from "@/lessons/journeys";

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
  const deepDives = intermediate.lessons.map((lesson) => ({
    ...lesson, sceneCount: LESSONS[lesson.id]?.scenes.length ?? 0,
  }));
  return (
    <main id="baseline" className="min-h-screen bg-(--lumo-bg) text-(--lumo-ink)">
      <div className="mx-auto max-w-5xl px-6 pb-24">
        <nav aria-label="Programs" className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c9cec6] py-6">
          <Link href="/" className="text-xl font-semibold tracking-tight"><span className="mr-2 inline-block h-4 w-4 rounded-full bg-amber-400" />lumo.guide</Link>
          <div className="flex flex-wrap items-center gap-5 text-sm font-medium">
            <a href="#journey" className="hover:underline">Core lessons</a>
            <a href="#intermediate" className="hover:underline">Deep dives</a>
            <Link href="/skills" className="hover:underline">Skills</Link>
          </div>
        </nav>
        <header className="py-10 sm:py-14">
          <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.05em] sm:text-6xl">Security for builders</h1>
          <p className="mt-4 max-w-3xl text-lg text-slate-700">Start with five core primitives, then go deeper into how each safeguard works, where it can fail, and the choices behind it.</p>
        </header>
        <div className="grid gap-5 sm:grid-cols-2">
          <a href="#journey" className="flex flex-col rounded-2xl bg-(--lumo-accent) p-7 text-white hover:bg-[#285752]">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#bde1cf]">Beginner · {rows.length} visual lessons</span>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight">{core.name}</h2>
            <p className="mt-3 mb-7 leading-relaxed text-[#ecf3ee]">{core.outcome}</p>
            <span className="mt-auto font-semibold">Explore lessons ↓</span>
          </a>
          <a href="#intermediate" className="flex flex-col rounded-2xl bg-(--lumo-panel-2) p-7 hover:bg-[#c9ded2]">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Intermediate · {deepDives.length} visual lessons</span>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight">{intermediate.name}</h2>
            <p className="mt-3 mb-7 leading-relaxed text-slate-700">{intermediate.outcome}</p>
            <span className="mt-auto font-semibold">Go deeper ↓</span>
          </a>
        </div>
        <section aria-labelledby="skill-heading" className="mt-5 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#c9cec6] bg-(--lumo-panel) p-7">
          <div className="max-w-xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Apply it to your own code</p>
            <h2 id="skill-heading" className="mt-3 text-2xl font-semibold tracking-tight">Inspect my app</h2>
            <p className="mt-2 leading-relaxed text-slate-700">Get practical security fixes for your mobile app, website or AI agent, with explanations and checks. Start directly in your coding assistant.</p>
          </div>
          <Link href="/skills/repo-readiness" className="rounded-lg bg-(--lumo-accent) px-5 py-3 font-semibold text-white hover:bg-[#285752]">Get the skill →</Link>
        </section>
        <section id="journey" aria-labelledby="core-heading" className="mt-12 scroll-mt-6 border-t border-[#c9cec6] pt-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#355b50]">Beginner</p>
          <h2 id="core-heading" className="text-3xl font-semibold tracking-tight">{core.name}</h2>
          <JourneyList lessons={rows} />
        </section>
        <section id="intermediate" aria-labelledby="intermediate-heading" className="mt-12 scroll-mt-6 border-t border-[#c9cec6] pt-8">
          <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[#355b50]">Intermediate</p>
          <h2 id="intermediate-heading" className="text-3xl font-semibold tracking-tight">{intermediate.name}</h2>
          <p className="mt-3 max-w-3xl text-slate-700">One deep dive for each core primitive. Follow the mechanisms and tradeoffs through the same store and support agent.</p>
          <JourneyList lessons={deepDives} />
        </section>
      </div>
    </main>
  );
}
