"use client";

import Link from "next/link";
import { useState } from "react";
import { JourneyList } from "@/components/JourneyList";
import { LESSONS } from "@/lessons";
import { PRIMARY_JOURNEY } from "@/lessons/journeys";

export default function Home() {
  const journey = PRIMARY_JOURNEY;
  const first = journey.lessons.find((lesson) => lesson.live)!;
  const rows = journey.lessons.map((lesson) => ({ ...lesson, sceneCount: LESSONS[lesson.id]?.scenes.length ?? 0 }));
  const [format, setFormat] = useState<"skill" | "lesson">("skill");

  return (
    <main className="min-h-screen bg-(--lumo-bg) text-(--lumo-ink)">
      <div className="mx-auto max-w-6xl px-6 pb-24">
        <nav className="flex items-center justify-between border-b border-[#c9cec6] py-6">
          <span className="text-xl font-semibold tracking-tight"><span className="mr-2 inline-block h-4 w-4 rounded-full bg-amber-400" />lumo.guide</span>
          <a href="#baseline" className="text-sm text-slate-600 hover:text-slate-950">Explore the baseline</a>
        </nav>

        <section className="grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#355b50]">For people building AI agents</p>
            <h1 className="mt-5 max-w-2xl text-5xl font-semibold leading-[1.02] tracking-[-0.055em] sm:text-7xl">Give your agent a security baseline.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-700">Use skills to put safeguards into practice. Learn how each safeguard works with short, visual lessons.</p>
            <Link href={`/lessons/${first.id}`} className="mt-8 inline-flex rounded-md bg-(--lumo-accent) px-5 py-3 font-medium text-white hover:bg-[#285752]">Explore the baseline →</Link>
            <p className="mt-3 text-sm text-slate-500">Free · no sign-up</p>
          </div>
          <div className="rounded-2xl bg-(--lumo-panel-2) p-5 sm:p-9">
            <div className="rounded-lg border border-[#a8b8a9] bg-(--lumo-panel) p-6 shadow-[7px_8px_0_#c0d2c7]">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Sample baseline</p>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight">Short-lived credentials</h2>
              <div className="mt-5 flex gap-2" aria-label="Preview format">
                {(["skill", "lesson"] as const).map((item) => <button key={item} type="button" aria-pressed={format === item} onClick={() => setFormat(item)} className={`rounded border px-3 py-1.5 text-sm capitalize ${format === item ? "border-(--lumo-accent) bg-(--lumo-accent) text-white" : "border-slate-300 text-slate-700"}`}>{item}</button>)}
              </div>
              <p className="mt-4 min-h-16 leading-relaxed text-slate-700" aria-live="polite">{format === "skill" ? "Review the credentials your agent uses. For each one, identify who issues it, when it expires, and how it gets renewed." : "A credential proves who is calling. Follow a temporary credential and see why a copied one stops working when it expires."}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-8 border-t border-[#c9cec6] py-10 sm:grid-cols-2">
          <article><p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Skills</p><h2 className="mt-3 text-2xl font-semibold tracking-tight">Give your agent a repeatable task.</h2><p className="mt-2 text-slate-700">Start with a concrete review you can run again as your agent changes.</p></article>
          <article><p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Concept lessons</p><h2 className="mt-3 text-2xl font-semibold tracking-tight">Understand the decision behind it.</h2><p className="mt-2 text-slate-700">Follow how safeguards work through short visual explanations.</p></article>
        </section>

        <section id="baseline" className="scroll-mt-8 border-t border-[#c9cec6] pt-10">
          <p id="journey" className="scroll-mt-10 text-xs font-semibold uppercase tracking-widest text-[#355b50]">Start here</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">{journey.name}</h2>
          <p className="mt-3 max-w-3xl text-slate-700">{journey.outcome}</p>
          <JourneyList lessons={rows} />
        </section>
      </div>
    </main>
  );
}
