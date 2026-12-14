// Lesson content registry. Plain data only, so the chat route can use it on the server.

import { lesson as agentIdentity } from "./agent-identity/content";
import { lesson as denialOfWallet } from "./denial-of-wallet/content";
import { lesson as hashing } from "./hashing/content";
import { lesson as leastPrivilegeForCodingAgents } from "./least-privilege-for-coding-agents/content";
import { lesson as promptInjection } from "./prompt-injection/content";
import { lesson as shortLivedCredentials } from "./short-lived-credentials/content";
import type { LessonContent } from "./types";

export const LESSONS: Record<string, LessonContent> = Object.fromEntries(
  [
    shortLivedCredentials,
    promptInjection,
    denialOfWallet,
    leastPrivilegeForCodingAgents,
    agentIdentity,
    hashing,
  ].map((l) => [l.id, l]),
);

export function getLesson(id: string): LessonContent {
  const lesson = LESSONS[id];
  if (!lesson) throw new Error(`Unknown lesson: ${id}`);
  return lesson;
}
