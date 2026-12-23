import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import * as gh from "@/lib/github";
export const metadata = {
  title: "Your workspace · Lumo",
  robots: { index: false },
};
const button =
  "inline-block rounded-lg bg-[#173e34] px-5 py-3 font-semibold text-white hover:bg-[#285752] disabled:opacity-50 cursor-pointer";
const field =
  "mt-2 w-full rounded-lg border border-[#bbcbbf] bg-white p-3 font-normal";
const messages: Record<string, string> = {
  denied: "GitHub authorization was canceled. You can try again.",
  invalid: "That sign-in link has expired. Start again below.",
  failed: "We couldn’t finish that request. Try again or check GitHub access.",
  expired: "Your session ended. Sign in again to continue.",
  missing: "Check your repository permissions and branch name, then try again.",
  access: "Check your repository and branch to reopen the dashboard.",
  disconnected:
    "Project disconnected. You can also remove the app in GitHub settings.",
};
function Account({ expired = false }) {
  return (
    <>
      <p className="text-xs font-semibold uppercase tracking-widest">
        Step 1 of 2 · Account
      </p>
      <h1 className="text-4xl font-semibold tracking-tight">
        Bring your project to Lumo.
      </h1>
      <p>
        Sign up or sign in with GitHub. Your first sign-in creates a private
        workspace. You choose which repositories to share when you install the
        GitHub App.
      </p>
      {expired && (
        <p role="alert">GitHub access expired. Please sign in again.</p>
      )}
      {gh.ready ? (
        <form action="/api/github/start" method="post">
          <button className={button}>Continue with GitHub →</button>
        </form>
      ) : (
        <p role="status" className="rounded-xl bg-[#e4eee3] p-5">
          GitHub signup isn’t configured yet. You can still{" "}
          <Link className="underline" href="/skills/repo-readiness">
            check your app with the readiness skill
          </Link>
          .
        </p>
      )}
      <p className="text-sm">
        Lumo requests read-only access to repository contents and metadata.
        Connecting saves your selection. It doesn’t run an assessment.
      </p>
    </>
  );
}
type Query = Promise<{
  status?: string;
  setup_action?: string;
  manage?: string;
}>;
async function Connection({ query }: { query: Query }) {
  const sid = (await cookies()).get("lumo_session")?.value;
  const { setup_action, manage, status } = await query;
  let auth;
  try {
    auth = await gh.session(sid);
  } catch (e) {
    if (e instanceof gh.Expired) return <Account expired />;
    return <Retry />;
  }
  if (!auth) return <Account expired={Boolean(sid)} />;
  const { user, token } = auth;
  const saved = await gh.project(user).catch(() => null);
  if (saved === null) return <Retry />;
  if (saved && !manage && !setup_action && !status) redirect("/dashboard");
  let repos: Awaited<ReturnType<typeof gh.repositories>> | undefined =
      undefined,
    active,
    branchOk = false;
  try {
    repos = await gh.repositories(token);
    active = saved && gh.match(repos, saved);
    if (active) {
      await gh.checkBranch(token, active, saved.branch);
      branchOk = true;
    }
  } catch (e) {
    if (e instanceof gh.Expired) return <Account expired />;
    if (!(e instanceof gh.Unavailable)) repos = undefined;
  }
  return (
    <>
      <div className="flex items-center justify-between">
        <span>@{user.login}</span>
        <form method="post" action="/api/github/logout">
          <button className="cursor-pointer underline">Sign out</button>
        </form>
      </div>
      {!saved && (
        <p className="text-xs font-semibold uppercase tracking-widest">
          Step 2 of 2 · Repository
        </p>
      )}
      <h1 className="text-4xl font-semibold tracking-tight">
        {saved ? "Manage connection" : "Connect your first project"}
      </h1>
      {!saved && (
        <p>
          Your GitHub account is linked. Choose a repository and confirm the
          branch to finish setup and open your dashboard.
        </p>
      )}
      {setup_action === "request" && (
        <p role="status">
          Waiting for your organization’s approval. Refresh this page after an
          admin approves the installation.
        </p>
      )}
      {saved && (
        <section className="space-y-3 rounded-xl bg-[#e4eee3] p-5">
          {active && branchOk ? (
            <>
              <h2 className="break-all text-xl font-semibold">
                {active.full_name}
              </h2>
              <p className="break-all">Connected · {saved.branch}</p>
              <Link href="/dashboard" prefetch={false} className={button}>
                Open dashboard →
              </Link>
            </>
          ) : (
            <p>
              {repos
                ? "Access to the saved repository or branch has changed. Restore access or select another project."
                : "We couldn’t verify your saved project."}
            </p>
          )}
          <form method="post" action="/api/github/disconnect">
            <button className="cursor-pointer underline">
              Disconnect project
            </button>
          </form>
          <p className="text-sm">
            Disconnecting clears your saved selection.{" "}
            <a
              className="underline"
              href="https://github.com/settings/installations"
            >
              Manage app permissions on GitHub
            </a>
            .
          </p>
        </section>
      )}
      {!repos ? (
        <Retry />
      ) : repos.length ? (
        <form className="space-y-5" action="/api/github/connect" method="post">
          <label className="block font-semibold">
            Repository
            <select
              className={field}
              name="repo"
              required
              defaultValue={
                active
                  ? active.installation + ":" + active.id
                  : repos.length === 1
                    ? repos[0].installation + ":" + repos[0].id
                    : ""
              }
            >
              <option value="" disabled>
                Choose a repository
              </option>
              {repos.map((r) => (
                <option key={r.id} value={r.installation + ":" + r.id}>
                  {r.full_name} · {r.default_branch}
                </option>
              ))}
            </select>
          </label>
          <label className="block font-semibold">
            Branch
            <input
              className={field}
              name="branch"
              maxLength={255}
              placeholder="Leave blank for the default branch"
            />
          </label>
          <button className={button}>
            {saved
              ? "Save and return to dashboard →"
              : "Finish setup and open dashboard →"}
          </button>
        </form>
      ) : (
        <p>
          No repositories are available yet. Install Lumo and choose{" "}
          <strong>Only select repositories</strong>. If your organization
          requires approval, return here after an admin approves your request.
        </p>
      )}
      <a
        className={repos?.length ? "underline" : button}
        href={"https://github.com/apps/" + gh.slug + "/installations/new"}
      >
        Choose repositories on GitHub ↗
      </a>
      <p className="text-sm">
        Lumo uses read-only access. You can change the selection in GitHub at
        any time.
      </p>
    </>
  );
}
function Retry() {
  return (
    <p role="alert">
      We couldn’t load GitHub access.{" "}
      <a className="underline" href="/workspace">
        Try again
      </a>
      .
    </p>
  );
}
async function Content({ query }: { query: Query }) {
  const { status } = await query;
  return (
    <>
      {status && Object.hasOwn(messages, status) && (
        <p role="status" className="rounded-lg bg-[#e4eee3] p-3">
          {messages[status]}
        </p>
      )}
      <Connection query={query} />
    </>
  );
}
export default function Workspace({ searchParams }: { searchParams: Query }) {
  return (
    <main className="min-h-screen bg-[#f7f8f1] px-5 py-10 text-[#173e34]">
      <div className="mx-auto max-w-xl">
        <nav className="flex justify-between">
          <Link className="text-2xl font-bold tracking-tight" href="/">
            ● lumo
          </Link>
          <Link href="/learn">Learn</Link>
        </nav>
        <section className="mt-16 space-y-6 rounded-2xl border border-[#d6dfd3] bg-[#fffef9] p-6 leading-relaxed shadow-sm sm:p-10">
          <Suspense fallback={<p>Opening your workspace…</p>}>
            <Content query={searchParams} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
