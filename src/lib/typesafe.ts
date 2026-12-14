// TypeSafe (Jev) client with guardrails. LOCAL USE ONLY for now.
//
// Why the guardrails live here: TypeSafe documents no per-key spend cap, expiry or
// scope (rate limits are per organization), so the key itself can't be limited.
// This module is the only place that may read TYPESAFE_API_KEY, and it:
//   1. refuses to run in the browser or on any Vercel deployment (preview or production);
//   2. refuses a key exposed through a NEXT_PUBLIC_ variable;
//   3. caps requests and input tokens per day, tracked in .typesafe/usage.json (gitignored);
//   4. caps the size of each request body.
// Turning this on in production is a deliberate change owned by the platform agent and
// approved by the user: the production key is a separate key the user adds to Vercel by hand.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const API_URL = "https://api.typesafe.ai/v1/systemone";
const MODEL = process.env.TYPESAFE_DEFAULT_MODEL || "jev-latest";
const DAILY_REQUESTS = Number(process.env.TYPESAFE_LOCAL_DAILY_REQUESTS) || 2_000;
const DAILY_INPUT_TOKENS = Number(process.env.TYPESAFE_LOCAL_DAILY_INPUT_TOKENS) || 5_000_000;
const MAX_BODY_BYTES = 256 * 1024;
const USAGE_FILE = path.join(process.cwd(), ".typesafe", "usage.json");

export class TypeSafeGuardError extends Error {
  name = "TypeSafeGuardError";
}

function assertLocalOnly(): string {
  if (typeof window !== "undefined") {
    throw new TypeSafeGuardError("TypeSafe must never be called from the browser.");
  }
  if (process.env.NEXT_PUBLIC_TYPESAFE_API_KEY) {
    throw new TypeSafeGuardError("Remove NEXT_PUBLIC_TYPESAFE_API_KEY: it would ship the key to every visitor.");
  }
  if (process.env.VERCEL || process.env.VERCEL_ENV || process.env.CI) {
    throw new TypeSafeGuardError("TypeSafe is enabled for local development only (blocked on Vercel and CI).");
  }
  const key = process.env.TYPESAFE_API_KEY;
  if (!key) {
    throw new TypeSafeGuardError("TYPESAFE_API_KEY is not set. Add your local-only key to app/.env.local.");
  }
  return key;
}

type Usage = { day: string; requests: number; inputTokens: number };

async function readUsage(): Promise<Usage> {
  const day = new Date().toISOString().slice(0, 10);
  try {
    const usage = JSON.parse(await readFile(USAGE_FILE, "utf8")) as Usage;
    if (usage.day === day) return usage;
  } catch {
    // First run or unreadable file: start a fresh day.
  }
  return { day, requests: 0, inputTokens: 0 };
}

async function writeUsage(usage: Usage) {
  await mkdir(path.dirname(USAGE_FILE), { recursive: true });
  await writeFile(USAGE_FILE, JSON.stringify(usage, null, 2));
}

export type TypeSafeQuestion = {
  type: "noul" | "choice" | "score" | "box";
  instructions: string;
  criteria?: unknown;
};

export type TypeSafeRequest = {
  state: Record<string, unknown>;
  questions: Record<string, TypeSafeQuestion>;
};

/** Sends one System One request. Throws on guard, budget or API failure: never treat a failure as an answer. */
export async function askTypeSafe(req: TypeSafeRequest): Promise<Record<string, unknown>> {
  const key = assertLocalOnly();

  const body = JSON.stringify({ model: MODEL, state: req.state, questions: req.questions });
  if (Buffer.byteLength(body) > MAX_BODY_BYTES) {
    throw new TypeSafeGuardError(`Request body is over the ${MAX_BODY_BYTES / 1024} KiB local limit.`);
  }

  const usage = await readUsage();
  if (usage.requests >= DAILY_REQUESTS || usage.inputTokens >= DAILY_INPUT_TOKENS) {
    throw new TypeSafeGuardError(
      `Daily local TypeSafe budget used (${usage.requests} requests, ${usage.inputTokens} input tokens). ` +
        "Raise TYPESAFE_LOCAL_DAILY_REQUESTS / TYPESAFE_LOCAL_DAILY_INPUT_TOKENS in .env.local if this is expected.",
    );
  }
  usage.requests += 1;
  await writeUsage(usage);

  const res = await fetch(API_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body,
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) {
    // Never include the key or the request headers in errors or logs.
    throw new Error(`TypeSafe request failed: ${res.status} ${res.statusText}`);
  }
  const json = (await res.json()) as Record<string, unknown> & { usage?: { input_tokens?: number } };

  usage.inputTokens += json.usage?.input_tokens ?? 0;
  await writeUsage(usage);
  return json;
}
