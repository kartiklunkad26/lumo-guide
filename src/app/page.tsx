import Link from "next/link";
import { Canvas } from "@/components/Canvas";
import { LESSONS } from "@/lib/lessons";

export default function Home() {
  const live = LESSONS.filter((l) => l.status === "live");
  const soon = LESSONS.filter((l) => l.status === "soon");

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-6xl px-6 pb-24">
        <nav className="flex items-center justify-between py-6">
          <span className="font-semibold tracking-tight">Make Security Simple</span>
          <a href="#lessons" className="text-sm text-slate-400 hover:text-slate-200">
            Lessons
          </a>
        </nav>

        {/* Hero */}
        <section className="pt-14 pb-20 sm:pt-24">
          <p className="text-sm font-medium uppercase tracking-widest text-amber-300/90">
            Security for people who build with AI
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
            You can ship the app.
            <br />
            <span className="text-slate-400">Now see why the safeguards matter.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-slate-300">
            AI lets anyone build and ship, but nobody hands you the security background. Each lesson is a short animated
            story about one real risk, with a guide you can ask questions as you go.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href={`/lessons/${live[0].slug}`}
              className="rounded-lg bg-slate-100 px-5 py-3 font-medium text-slate-950 hover:bg-white"
            >
              Start the first lesson →
            </Link>
            <span className="text-sm text-slate-500">Free · no sign-up</span>
          </div>
        </section>

        {/* Lessons */}
        <section id="lessons" className="scroll-mt-8">
          <h2 className="text-sm font-medium uppercase tracking-widest text-slate-500">Lessons</h2>

          {live.map((l) => (
            <Link
              key={l.slug}
              href={`/lessons/${l.slug}`}
              className="group mt-6 grid gap-8 rounded-2xl bg-slate-900/60 p-6 ring-1 ring-slate-800 transition hover:ring-slate-600 lg:grid-cols-[1fr_1.25fr] lg:p-8"
            >
              <div className="flex flex-col">
                <div className="flex items-center gap-3 text-xs">
                  <span className="rounded-full bg-emerald-400/15 px-2.5 py-1 font-medium text-emerald-300">
                    Available now
                  </span>
                  <span className="text-slate-500">{l.topic}</span>
                </div>
                <h3 className="mt-4 text-3xl font-semibold tracking-tight">{l.title}</h3>
                <p className="mt-3 text-slate-300">{l.tagline}</p>
                <ul className="mt-6 space-y-2 text-sm text-slate-400">
                  <li>· How one leaked key becomes someone else&apos;s Claude bill</li>
                  <li>· Why short-lived credentials make a leak a non-event</li>
                  <li>· The three steps to switch, on Vercel and AWS</li>
                </ul>
                <span className="mt-8 font-medium text-slate-100 group-hover:underline lg:mt-auto lg:pt-8">
                  Start lesson →
                </span>
              </div>
              <div aria-hidden className="pointer-events-none self-center">
                {l.previewScene && <Canvas scene={l.previewScene} />}
              </div>
            </Link>
          ))}

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {soon.map((l) => (
              <div key={l.slug} className="rounded-2xl p-6 ring-1 ring-slate-800">
                <div className="flex items-center gap-3 text-xs">
                  <span className="rounded-full bg-slate-800 px-2.5 py-1 text-slate-400">Coming soon</span>
                  <span className="text-slate-500">{l.topic}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-200">{l.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{l.tagline}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mt-24 grid gap-8 border-t border-slate-800 pt-12 sm:grid-cols-3">
          {[
            ["Watch the story", "One diagram that changes as the story unfolds, so you see where things go wrong."],
            ["Ask anything", "A guide answers your questions and moves the diagram to the part that explains it."],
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
