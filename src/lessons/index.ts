// Lesson content registry. Plain data only, so the chat route can use it on the server.

import { lesson as agentIdentity } from "./agent-identity/content";
import { lesson as denialOfWallet } from "./denial-of-wallet/content";
import { lesson as hashing } from "./hashing/content";
import { lesson as leastPrivilegeForCodingAgents } from "./least-privilege-for-coding-agents/content";
import { lesson as promptInjection } from "./prompt-injection/content";
import { lesson as shortLivedCredentials } from "./short-lived-credentials/content";
import { lesson as credentialLifecycle } from "./credential-lifecycle/content";
import { lesson as trustBoundaries } from "./trust-boundaries/content";
import { lesson as budgetsAndBackpressure } from "./budgets-and-backpressure/content";
import { lesson as permissionBoundaries } from "./permission-boundaries/content";
import { lesson as identityAndDelegation } from "./identity-and-delegation/content";
import type { LessonContent } from "./types";

export const LESSONS: Record<string, LessonContent> = Object.fromEntries(
  [
    shortLivedCredentials,
    promptInjection,
    denialOfWallet,
    leastPrivilegeForCodingAgents,
    agentIdentity,
    credentialLifecycle,
    trustBoundaries,
    budgetsAndBackpressure,
    permissionBoundaries,
    identityAndDelegation,
    hashing,
  ].map((l) => [l.id, l]),
);

export function getLesson(id: string): LessonContent {
  const lesson = LESSONS[id];
  if (!lesson) throw new Error(`Unknown lesson: ${id}`);
  return lesson;
}
