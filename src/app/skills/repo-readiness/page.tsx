import type { Metadata } from "next";
import Link from "next/link";
import { SkillPrompt } from "@/components/SkillPrompt";

export const metadata: Metadata = {
  title: "Inspect my app · Lumo security skill",
  description: "Inspect a mobile app, website or AI agent with your coding assistant. Get practical fixes mapped to five security fundamentals, with explanations and verification steps.",
  alternates: { canonical: "https://lumo.guide/skills/repo-readiness" },
};

const prompt = "Read repo-readiness/SKILL.md and follow it to inspect this project. Recommend easy security fixes mapped to the five primitives. Do not edit code yet.";

const primitives = [
  { title: "Protect credentials", description: "Find where service credentials and user tokens live, and which boundaries keep them private.", lesson: "Credential Management", href: "/lessons/short-lived-credentials" },
  { title: "Enforce access and permissions", description: "Check who can act on whose data, including the permissions an agent's tools carry.", lesson: "Least Privilege", href: "/lessons/least-privilege-for-coding-agents" },
  { title: "Control untrusted input and actions", description: "Follow requests, documents and model output to the code that decides what may happen.", lesson: "Handling Untrusted Input", href: "/lessons/prompt-injection" },
  { title: "Minimize sensitive data", description: "Look for unnecessary copies in logs, analytics, caches and provider requests.", lesson: null, href: null },
  { title: "Bound resource use and costs", description: "Inspect limits on retries, requests, paid calls and agent steps.", lesson: "Resource and Cost Limits", href: "/lessons/denial-of-wallet" },
];

export default function RepoReadiness() {
  return (
    <main className="min-h-screen bg-(--lumo-bg) text-(--lumo-ink)">
      <div className="mx-auto max-w-5xl px-6 pb-24">
        <nav aria-label="Main navigation" className="flex flex-wrap items-center justify-between gap-4 border-b border-[#c9cec6] py-6">
          <Link href="/" className="text-xl font-semibold tracking-tight"><span className="mr-2 inline-block h-4 w-4 rounded-full bg-amber-400" />lumo.guide</Link>
          <Link href="/skills" className="text-sm font-medium hover:underline">All skills →</Link>
        </nav>

        <header className="py-12 sm:py-16">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Mobile apps · Websites · AI agents</p>
          <h1 className="mt-4 text-5xl font-semibold leading-[1.05] tracking-[-0.05em] sm:text-6xl">Inspect my app</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-700">Turn your own code into a practical security lesson. Use your coding assistant to find useful fixes, understand why they matter, and verify an improvement.</p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <a href="/downloads/repo-readiness.zip" download className="rounded-lg bg-(--lumo-accent) px-6 py-3 font-semibold text-white hover:bg-[#285752] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--lumo-accent)">Download skill ZIP ↓</a>
            <a href="https://github.com/kartiklunkad26/lumo-guide/blob/main/skills/repo-readiness/SKILL.md" className="text-sm font-medium underline underline-offset-4">Read the instructions</a>
          </div>
          <p className="mt-4 text-sm text-slate-600">Free · No lesson prerequisites · Inspects first; changes code when you ask</p>
        </header>

        <section aria-labelledby="start-heading" className="grid gap-8 rounded-2xl bg-(--lumo-panel-2) p-7 sm:p-9 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Start with your project</p>
            <h2 id="start-heading" className="mt-3 text-3xl font-semibold tracking-tight">Bring the skill to your coding assistant.</h2>
            <ol className="mt-6 list-decimal space-y-4 pl-5 leading-relaxed text-slate-700">
              <li>Download and extract the ZIP into your project. Keep the entire <code className="text-sm">repo-readiness</code> folder together.</li>
              <li>Open the project in a coding assistant that can read local files. Give it the prompt shown here.</li>
              <li>Review the findings. Ask it to apply a chosen fix and run the proposed local checks.</li>
            </ol>
          </div>
          <div className="self-center">
            <SkillPrompt prompt={prompt} />
            <p className="mt-4 text-sm leading-relaxed text-slate-600">The inspection uses your coding assistant’s existing project access and data handling. You do not upload your repository to this page.</p>
          </div>
        </section>

        <section aria-labelledby="report-heading" className="mt-12 grid gap-8 border-t border-[#c9cec6] pt-8 lg:grid-cols-2">
          <div>
            <h2 id="report-heading" className="text-3xl font-semibold tracking-tight">A clear next action.</h2>
            <p className="mt-4 leading-relaxed text-slate-700">The skill maps each finding to a security primitive and points to the relevant code. It explains the consequence, a small useful change, its trade-off, and how to check the result.</p>
            <ul className="mt-5 list-disc space-y-2 pl-5 text-slate-700">
              <li>Urgent issues appear first, even when the fix is involved.</li>
              <li>Up to three easy fixes, based on evidence in your project.</li>
              <li>Appropriate controls and missing evidence are called out.</li>
              <li>Proposed checks are distinguished from tests actually run.</li>
            </ul>
          </div>
          <aside aria-label="Example finding" className="rounded-xl border border-[#c9cec6] bg-(--lumo-panel) p-6">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#355b50]">Example finding · Minimize sensitive data</p>
            <h3 className="mt-4 text-xl font-semibold">Keep contact messages out of logs.</h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">Your contact handler logs the full message. That creates another copy of information a visitor may have intended only for the recipient.</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-700"><strong>Change:</strong> Keep the request ID and delivery outcome. Use synthetic messages to debug formatting problems.</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-700"><strong>Check:</strong> A dummy message reaches the fake mailer, stays out of logs, and a failed delivery is still traceable by ID.</p>
            <p className="mt-4 text-xs text-slate-500">Illustrative example. An inspection cites files from your project.</p>
          </aside>
        </section>

        <section aria-labelledby="primitives-heading" className="mt-12 border-t border-[#c9cec6] pt-8">
          <h2 id="primitives-heading" className="text-3xl font-semibold tracking-tight">Five fundamentals, applied to your app.</h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-slate-700">The inspection adapts to mobile code, websites and agent tools, including products that combine them. Every finding includes an explanation. Lessons are there when you want more depth.</p>
          <ol className="mt-6 divide-y divide-[#d8ddd4] overflow-hidden rounded-xl border border-[#c9cec6] bg-(--lumo-panel)">
            {primitives.map((primitive, index) => (
              <li key={primitive.title} className="flex items-start gap-4 p-5">
                <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-(--lumo-accent) text-sm font-semibold text-white">{index + 1}</span>
                <div>
                  <h3 className="font-semibold">{primitive.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{primitive.description}</p>
                  {primitive.href && <Link href={primitive.href} className="mt-2 inline-block text-sm font-medium text-(--lumo-accent) underline underline-offset-4">Optional lesson: {primitive.lesson} →</Link>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <p className="mt-8 max-w-3xl text-sm leading-relaxed text-slate-600">Findings are limited to the code and evidence reviewed. Deployment permissions, vendor settings and native device behavior may need separate checks. Completing a lesson does not verify a control in your app.</p>
      </div>
    </main>
  );
}
