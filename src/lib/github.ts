import { createHash, randomBytes } from "node:crypto";
import { EncryptJWT, jwtDecrypt } from "jose";

export const origin = process.env.LUMO_ORIGIN;
export const client = process.env.GITHUB_CLIENT_ID;
export const slug = process.env.GITHUB_APP_SLUG;
export const callback = origin + "/api/github/callback";
const secret = Buffer.from(process.env.LUMO_SESSION_KEY ?? "", "base64");
export const ready = Boolean(
  origin &&
  client &&
  slug &&
  process.env.GITHUB_CLIENT_SECRET &&
  secret.length === 32 &&
  process.env.SUPABASE_URL &&
  process.env.SUPABASE_SECRET_KEY,
);
export const cookieOptions = {
  httpOnly: true,
  secure: origin?.startsWith("https://") ?? true,
  sameSite: "lax" as const,
  path: "/",
};
export const nonce = () => randomBytes(32).toString("base64url");
export const hash = (s: string) =>
  createHash("sha256").update(s).digest("base64url");
export class Expired extends Error {}
export class Unavailable extends Error {}
export type User = { id: number; login: string };
export type Project = {
  installation: number;
  repository: number;
  branch: string;
};
type Repo = {
  id: number;
  full_name: string;
  default_branch: string;
  permissions?: { pull: boolean };
};
type Install = { id: number; app_slug: string; suspended_at: string | null };

async function github<T>(token: string, path: string): Promise<T> {
  const response = await fetch("https://api.github.com" + path, {
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/vnd.github+json",
    },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(7000),
  });
  if (response.status === 401) throw new Expired();
  if (response.status === 404) throw new Unavailable();
  if (!response.ok) throw new Error("GitHub unavailable");
  return response.json();
}
export async function exchange(code: string, verifier: string) {
  const r = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json" },
    body: new URLSearchParams({
      client_id: client!,
      client_secret: process.env.GITHUB_CLIENT_SECRET!,
      code,
      code_verifier: verifier,
      redirect_uri: callback,
    }),
    signal: AbortSignal.timeout(8000),
    redirect: "error",
  });
  const data = await r.json();
  if (!r.ok || !data.access_token) throw new Expired();
  const user = await github<User>(data.access_token, "/user");
  if (!Number.isSafeInteger(user.id)) throw new Expired();
  return {
    user,
    token: data.access_token as string,
    ttl: Math.min(data.expires_in ?? 28800, 28800),
  };
}
async function db<T>(
  table: string,
  query: string,
  method = "GET",
  body?: object,
): Promise<T> {
  const r = await fetch(
    process.env.SUPABASE_URL + "/rest/v1/lumo_" + table + "?" + query,
    {
      method,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(6000),
      headers: {
        apikey: process.env.SUPABASE_SECRET_KEY!,
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates,return=minimal",
      },
      body: body && JSON.stringify(body),
    },
  );
  if (!r.ok) throw new Error("Storage unavailable");
  return method === "GET" ? r.json() : (undefined as T);
}
export async function signup({
  user,
  token,
  ttl,
}: Awaited<ReturnType<typeof exchange>>) {
  const sid = nonce();
  const encrypted = await new EncryptJWT({ token })
    .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
    .setSubject(String(user.id))
    .setAudience(hash(sid))
    .setExpirationTime(Math.floor(Date.now() / 1000) + ttl)
    .encrypt(secret);
  await db("users", "", "POST", { id: user.id });
  await db("sessions", "", "POST", {
    digest: hash(sid),
    owner: user.id,
    encrypted,
    expires_at: new Date(Date.now() + ttl * 1000).toISOString(),
  });
  return sid;
}
export async function session(sid?: string) {
  if (!sid || !ready) return null;
  const [row] = await db<{ owner: number; encrypted: string }[]>(
    "sessions",
    "digest=eq." + hash(sid),
  );
  if (!row) return null;
  const claims = await jwtDecrypt(row.encrypted, secret, {
    subject: String(row.owner),
    audience: hash(sid),
    keyManagementAlgorithms: ["dir"],
    contentEncryptionAlgorithms: ["A256GCM"],
  }).catch(() => null);
  if (typeof claims?.payload.token !== "string") return null;
  const token = claims.payload.token;
  const user = await github<User>(token, "/user");
  if (user.id !== row.owner) throw new Expired();
  return { user, token };
}
export const logout = (sid: string) =>
  db("sessions", "digest=eq." + hash(sid), "DELETE");
export const disconnect = (user: User) =>
  db("projects", "owner=eq." + user.id, "DELETE");
export async function project(user: User) {
  const [row] = await db<Project[]>("projects", "owner=eq." + user.id);
  return row;
}
// User access tokens restrict the installation list to the intersection with this user's permissions.
async function list<T>(token: string, path: string, key: string) {
  const items: T[] = [];
  for (let page = 1; page <= 10; page++) {
    const result = await github<Record<string, T[]>>(
      token,
      path + "?per_page=100&page=" + page,
    );
    items.push(...result[key]);
    if (result[key].length < 100) return items;
  }
  throw new Error("Selection too large");
}
export async function repositories(token: string) {
  const installs = await list<Install>(
    token,
    "/user/installations",
    "installations",
  );
  const repos: (Repo & { installation: number })[] = [];
  for (const i of installs.filter(
    (i) => i.app_slug === slug && !i.suspended_at,
  )) {
    if (!Number.isSafeInteger(i.id) || installs.length > 50)
      throw new Error("Installation limit");
    const available = await list<Repo>(
      token,
      "/user/installations/" + i.id + "/repositories",
      "repositories",
    );
    for (const repo of available)
      if (repo.permissions?.pull !== false)
        repos.push({ ...repo, installation: i.id });
  }
  return repos;
}
export function match(
  repos: Awaited<ReturnType<typeof repositories>>,
  p: Project,
) {
  return repos.find(
    (r) => r.id === p.repository && r.installation === p.installation,
  );
}
export async function checkBranch(token: string, repo: Repo, branch: string) {
  if (!branch || branch.length > 255 || branch === "." || branch === "..")
    throw new Unavailable();
  const result = await github<{ name: string; commit: { sha: string } }>(
    token,
    "/repos/" + repo.full_name + "/branches/" + encodeURIComponent(branch),
  );
  if (result.name !== branch) throw new Unavailable();
  return result.commit.sha;
}

export async function dashboardProject(auth: { user: User; token: string }) {
  const saved = await project(auth.user);
  if (!saved) return null;
  const repo = match(await repositories(auth.token), saved);
  if (!repo) throw new Unavailable();
  const sha = await checkBranch(auth.token, repo, saved.branch);
  return { name: repo.full_name, branch: saved.branch, sha };
}
export async function connect(auth: { user: User; token: string }, p: Project) {
  const repo = match(await repositories(auth.token), p);
  if (!repo) throw new Unavailable();
  const branch = p.branch || repo.default_branch;
  await checkBranch(auth.token, repo, branch);
  await db("projects", "", "POST", {
    owner: auth.user.id,
    installation: repo.installation,
    repository: repo.id,
    branch,
  });
}
