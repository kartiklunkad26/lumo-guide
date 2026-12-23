import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { SkillPrompt } from "@/components/SkillPrompt";
import * as gh from "@/lib/github";

export const metadata = { title: "Dashboard · Lumo", robots: { index: false } };
type Query = Promise<{ status?: string }>;

async function Overview({ query }: { query: Query }) {
  const sid = (await cookies()).get("lumo_session")?.value;
  let auth, project;
  try {
    auth = await gh.session(sid);
    if (auth) project = await gh.dashboardProject(auth);
  } catch (error) {
    if (error instanceof gh.Expired) redirect("/workspace?status=expired");
    if (error instanceof gh.Unavailable) redirect("/workspace?status=access");
    return (
      <section className="my-16 space-y-5">
        <h1 className="text-3xl font-semibold">
          We couldn’t load your project.
        </h1>
        <p>
          Lumo couldn’t verify the connection. Your saved selection hasn’t
          changed.
        </p>
        <a href="/dashboard" className="underline">
          Try again
        </a>
        <Link className="ml-5 underline" href="/workspace?manage=1">
          Manage connection
        </Link>
      </section>
    );
  }
  if (!auth || !project) redirect("/workspace");
  const connected = (await query).status === "connected";
  const repoUrl = "https://github.com/" + project.name;
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#cbd7cd] py-6">
        <div className="flex items-center gap-5">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            <span className="mr-2 inline-block size-4 rounded-full bg-[#e9bf62]" />
            lumo
          </Link>
          <span className="border-l border-[#cbd7cd] pl-5 font-medium">
            Dashboard
          </span>
        </div>
        <div className="flex items-center gap-5 text-sm">
          <span className="break-all">@{auth.user.login}</span>
          <form method="post" action="/api/github/logout">
            <button className="cursor-pointer underline underline-offset-4">
              Sign out
            </button>
          </form>
        </div>
      </header>
      {connected && (
        <div
          role="status"
          className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#dcebdc] px-5 py-4"
        >
          <p>
            <strong>✓ Setup complete.</strong> Your Lumo account is ready and
            your repository is connected.
          </p>
          <Link href="/dashboard" replace className="text-sm underline">
            Dismiss
          </Link>
        </div>
      )}
      <section className="flex flex-wrap items-end justify-between gap-6 py-10">
        <div className="min-w-0">
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-widest uppercase">
            <span className="size-2 rounded-full bg-[#368555]" />
            GitHub connected
          </p>
          <h1 className="break-all text-4xl font-semibold tracking-tight sm:text-5xl">
            {project.name}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#476057]">
            <code className="break-all">{project.branch}</code> ·
            <a
              className="font-mono underline underline-offset-4"
              href={repoUrl + "/commit/" + project.sha}
            >
              {project.sha.slice(0, 7)} ↗
            </a>
          </p>
        </div>
        <Link
          href="/workspace?manage=1"
          prefetch={false}
          className="rounded-lg border border-[#a9bfb2] px-4 py-2 text-sm font-medium hover:bg-[#e4eee3]"
        >
          Manage connection
        </Link>
      </section>
      <div className="grid items-start gap-6 lg:grid-cols-[1.8fr_1fr]">
        <section className="overflow-hidden rounded-2xl border border-[#d6dfd3] bg-[#fffef9]">
          <div className="bg-[#173e34] p-7 text-white sm:p-10">
            <p className="text-xs font-semibold tracking-widest text-[#d8ec91] uppercase">
              Your next step
            </p>
            <h2 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
              Run your first security review
            </h2>
            <p className="mt-4 max-w-lg leading-relaxed text-[#dceade]">
              Use Lumo’s readiness skill in your coding assistant to find the
              most important fixes and learn how to check them.
            </p>
            <a
              download
              href="/downloads/repo-readiness.zip"
              className="mt-7 inline-block rounded-lg bg-[#d8ec91] px-5 py-3 font-semibold text-[#173e34] hover:bg-[#e7f7b5]"
            >
              Download readiness skill ↓
            </a>
          </div>
          <div className="p-7 sm:p-10">
            <h3 className="text-xl font-semibold">
              Open the project in your editor
            </h3>
            <p className="mt-2 leading-relaxed text-[#476057]">
              Check out <code className="break-all">{project.branch}</code>,
              extract the ZIP into the repository root, then paste this prompt
              into your assistant.
            </p>
            <SkillPrompt prompt="Read repo-readiness/SKILL.md and follow it to inspect this project. Recommend the first security fix and explain how to verify it. Wait for my approval before editing files." />
          </div>
        </section>
        <aside className="space-y-6">
          <section className="rounded-2xl bg-[#e4eee3] p-7">
            <h2 className="text-xl font-semibold tracking-tight">
              Security readiness
            </h2>
            <p className="mt-5 border-t border-[#bfd2c3] pt-5 font-medium">
              No assessment on file
            </p>
            <p className="mt-2 text-sm leading-relaxed text-[#476057]">
              Connecting GitHub verifies read access. Reviews run in your
              editor, and results stay there. Hosted assessments are coming.
            </p>
          </section>
          <nav
            aria-label="Project resources"
            className="flex flex-col divide-y divide-[#d6dfd3] px-3 text-sm font-medium"
          >
            <Link
              className="py-4 hover:underline"
              href="/skills/repo-readiness"
            >
              See a sample report →
            </Link>
            <Link className="py-4 hover:underline" href="/learn">
              Explore security lessons →
            </Link>
            <a className="py-4 hover:underline" href={repoUrl}>
              View on GitHub ↗
            </a>
          </nav>
        </aside>
      </div>
    </>
  );
}
export default function Dashboard({ searchParams }: { searchParams: Query }) {
  return (
    <main className="min-h-screen bg-[#f7f8f1] px-5 pb-16 text-[#173e34]">
      <div className="mx-auto max-w-6xl">
        <Suspense fallback={<p className="py-16">Opening your dashboard…</p>}>
          <Overview query={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
