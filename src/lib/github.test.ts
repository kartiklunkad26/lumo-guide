import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";

test("GitHub connection is scoped to the live user, installation and repository", async (t) => {
  Object.assign(process.env, {
    LUMO_ORIGIN: "https://example.org",
    GITHUB_APP_SLUG: "example",
    GITHUB_CLIENT_ID: "test",
    GITHUB_CLIENT_SECRET: "test",
    LUMO_SESSION_KEY: randomBytes(32).toString("base64"),
    SUPABASE_URL: "https://db.example.org",
    SUPABASE_SECRET_KEY: "test",
  });
  const gh = (await import(
    new URL("./github.ts", import.meta.url).href
  )) as typeof import("./github");
  let allowed = true,
    userId = 12;
  let session: Record<string, unknown> | undefined;
  const writes: unknown[] = [];
  t.mock.method(
    globalThis,
    "fetch",
    async (input: string, init: RequestInit) => {
      const url = new URL(input);
      const body = init.body ? JSON.parse(String(init.body)) : null;
      switch (url.pathname) {
        case "/rest/v1/lumo_users":
          break;
        case "/rest/v1/lumo_sessions":
          if (init.method === "POST") session = body;
          if (init.method === "DELETE") session = undefined;
          return Response.json(session ? [session] : []);
        case "/user":
          return Response.json({ id: userId, login: "builder" });
        case "/user/installations":
          return Response.json({
            installations: [{ app_slug: "example", id: 3 }],
          });
        case "/user/installations/3/repositories":
          return Response.json({
            repositories: allowed
              ? [{ id: 9, full_name: "owner/app", default_branch: "main" }]
              : [],
          });
        case "/repos/owner/app/branches/main":
          return Response.json({
            name: "main",
            commit: { sha: "a".repeat(40) },
          });
        case "/rest/v1/lumo_projects":
          if (init.method === "POST") writes.push(body);
          else {
            assert.equal(url.searchParams.get("owner"), "eq.12");
            if (init.method === "GET") return Response.json(writes);
          }
          break;
        default:
          throw new Error("Unexpected request " + url.pathname);
      }
      return Response.json({});
    },
  );
  const sid = await gh.signup({
    user: { id: 12, login: "builder" },
    token: "private-github-token",
    ttl: 100,
  });
  assert.ok(!JSON.stringify(session).includes("private-github-token"));
  assert.equal(await gh.session("wrong-cookie"), null);
  userId = 19;
  await assert.rejects(gh.session(sid), gh.Expired);
  userId = 12;
  const auth = await gh.session(sid);
  assert.ok(auth);
  const selection = { installation: 3, repository: 9, branch: "" };
  await assert.rejects(
    gh.connect(auth, { ...selection, installation: 5 }),
    gh.Unavailable,
  );
  await gh.connect(auth, selection);
  assert.deepEqual(await gh.dashboardProject(auth), {
    name: "owner/app",
    branch: "main",
    sha: "a".repeat(40),
  });
  allowed = false;
  await assert.rejects(gh.dashboardProject(auth), gh.Unavailable);
  await assert.rejects(gh.connect(auth, selection), gh.Unavailable);
  assert.deepEqual(writes, [
    { owner: 12, installation: 3, repository: 9, branch: "main" },
  ]);
  assert.equal((await gh.project(auth.user)).repository, 9);
  await gh.disconnect(auth.user);
  await gh.logout(sid);
  assert.equal(await gh.session(sid), null);
});
