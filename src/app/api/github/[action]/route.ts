import { NextRequest, NextResponse } from "next/server";
import * as gh from "@/lib/github";

function go(status = "", path = "/workspace") {
  const response = NextResponse.redirect(
    new URL(path + (status ? "?status=" + status : ""), gh.origin!),
    303,
  );
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
type Context = { params: Promise<{ action: string }> };
export async function GET(req: NextRequest, { params }: Context) {
  if (!gh.ready)
    return new Response("GitHub signup is unavailable", { status: 503 });
  if ((await params).action !== "callback")
    return new Response(null, { status: 404 });
  const query = req.nextUrl.searchParams;
  const [state, verifier] =
    req.cookies.get("lumo_flow")?.value.split(".") ?? [];
  if (!state || !verifier || state !== query.get("state")) return go("invalid");
  const code = query.get("code");
  let result;
  try {
    if (!code) result = go("denied");
    else {
      const account = await gh.exchange(code, verifier);
      const sid = await gh.signup(account);
      result = go();
      result.cookies.set("lumo_session", sid, {
        ...gh.cookieOptions,
        maxAge: account.ttl,
      });
    }
  } catch {
    result = go("failed");
  }
  result.cookies.delete("lumo_flow");
  return result;
}
export async function POST(req: NextRequest, { params }: Context) {
  if (!gh.ready)
    return new Response("GitHub signup is unavailable", { status: 503 });
  if (req.headers.get("origin") !== gh.origin)
    return new Response(null, { status: 403 });
  const { action } = await params;
  const sid = req.cookies.get("lumo_session")?.value;
  try {
    if (action === "start") {
      const state = gh.nonce(),
        verifier = gh.nonce();
      const url = new URL("https://github.com/login/oauth/authorize");
      url.search = new URLSearchParams({
        client_id: gh.client!,
        state,
        redirect_uri: gh.callback,
        code_challenge: gh.hash(verifier),
        code_challenge_method: "S256",
      }).toString();
      const response = NextResponse.redirect(url, 303);
      response.headers.set("Cache-Control", "no-store");
      response.cookies.set("lumo_flow", state + "." + verifier, {
        ...gh.cookieOptions,
        maxAge: 600,
      });
      return response;
    }
    if (action === "logout") {
      if (sid) await gh.logout(sid);
      const response = go();
      response.cookies.delete("lumo_session");
      response.cookies.delete("lumo_flow");
      return response;
    }
    const auth = await gh.session(sid);
    if (!auth) return go("expired");
    if (action === "disconnect") {
      await gh.disconnect(auth.user);
      return go("disconnected");
    }
    if (action !== "connect") return new Response(null, { status: 404 });
    const form = await req.formData();
    const [installation, repository] = String(form.get("repo"))
      .split(":")
      .map(Number);
    await gh.connect(auth, {
      installation,
      repository,
      branch: String(form.get("branch") ?? "").trim(),
    });
    return go("connected", "/dashboard");
  } catch (e) {
    return go(
      e instanceof gh.Expired
        ? "expired"
        : e instanceof gh.Unavailable
          ? "missing"
          : "failed",
    );
  }
}
