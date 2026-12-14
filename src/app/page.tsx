import Link from "next/link";
import { JourneyList } from "@/components/JourneyList";
import { LESSONS } from "@/lessons";
import { CANVASES } from "@/lessons/canvases";
import { JOURNEYS, PRIMARY_JOURNEY } from "@/lessons/journeys";

export default function Home() {
  const journey = PRIMARY_JOURNEY;
  const first = journey.lessons.find((l) => l.live)!;
  const preview = LESSONS[first.id];
  const Preview = CANVASES[first.id];
  const rows = journey.lessons.map((l) => ({ ...l, sceneCount: LESSONS[l.id]?.scenes.length ?? 0 }));
  const others = JOURNEYS.filter((j) => j.id !== journey.id);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 pb-24">
        <nav className="flex items-center justify-between py-6">
          <span className="font-semibold tracking-tight">lumo.guide</span>
          <a href="#journey" className="text-sm text-slate-400 hover:text-slate-200">
            Lessons
          </a>
        </nav>

        {/* Hero */}
        <section className="grid items-center gap-12 pt-12 pb-16 sm:pt-20 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="text-sm font-medium uppercase tracking-widest text-amber-300/90">
              Security for people who build with AI
            </p>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              You can ship the agent.
              <br />
              <span className="text-slate-400">Now see why the safeguards matter.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-slate-300">
              AI lets anyone build and ship, but nobody hands you the security background. Each lesson is a short
              animated story about one real risk, with a guide you can ask questions as you go.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href={`/lessons/${first.id}`}
                className="rounded-lg bg-slate-100 px-5 py-3 font-medium text-slate-950 hover:bg-white"
              >
                Start: {journey.name} →
              </Link>
              <span className="text-sm text-slate-500">Free · no sign-up</span>
            </div>
          </div>
          <div aria-hidden className="pointer-events-none">
            <Preview scene={preview.previewScene} />
          </div>
        </section>

        {/* The journey */}
        <section id="journey" className="scroll-mt-8 border-t border-slate-800 pt-12">
          <p className="text-sm font-medium uppercase tracking-widest text-slate-500">Journey</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">{journey.name}</h2>
          <p className="mt-3 max-w-3xl text-slate-300">{journey.outcome}</p>
          <JourneyList lessons={rows} />
        </section>

        {/* What's next */}
        <section className="mt-20">
          <p className="text-sm font-medium uppercase tracking-widest text-slate-500">More journeys</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {others.map((j) => {
              const start = j.lessons.find((l) => l.live);
              return (
                <div key={j.id} className="flex flex-col rounded-2xl p-6 ring-1 ring-slate-800">
                  <h3 className="font-semibold text-slate-200">{j.name}</h3>
                  <p className="mt-2 text-sm text-slate-400">{j.outcome}</p>
                  <p className="mt-3 text-xs text-slate-500">
                    {j.lessons.length} lessons · {j.lessons.filter((l) => l.live).length} ready now
                  </p>
                  {start && (
                    <Link
                      href={`/lessons/${start.id}`}
                      className="mt-4 self-start text-sm font-medium text-emerald-300 hover:text-emerald-200"
                    >
                      Start: {start.title} →
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section className="mt-24 grid gap-8 border-t border-slate-800 pt-12 sm:grid-cols-3">
          {[
            ["Watch the story", "One diagram that changes as the story unfolds, so you see where things go wrong."],
            ["Ask anything", "A guide goes deeper on whatever is on screen, while you move through the story at your own pace."],
            ["Fix it", "Every lesson ends with the concrete steps to do it right in your own app."],
          ].map(([t, b]) => (
            <div key={t}>
              <p className="font-semibold text-slate-100">{t}</p>
              <p className="mt-2 text-sm text-slate-400">{b}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
