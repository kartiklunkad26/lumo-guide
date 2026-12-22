import type { ComponentType } from "react";
import { Canvas as AgentIdentity } from "./agent-identity/Canvas";
import { Canvas as DenialOfWallet } from "./denial-of-wallet/Canvas";
import { Canvas as Hashing } from "./hashing/Canvas";
import { Canvas as LeastPrivilegeForCodingAgents } from "./least-privilege-for-coding-agents/Canvas";
import { Canvas as PromptInjection } from "./prompt-injection/Canvas";
import { Canvas as ShortLivedCredentials } from "./short-lived-credentials/Canvas";
import { Canvas as CredentialLifecycle } from "./credential-lifecycle/Canvas";
import { Canvas as TrustBoundaries } from "./trust-boundaries/Canvas";
import { Canvas as BudgetsAndBackpressure } from "./budgets-and-backpressure/Canvas";
import { Canvas as PermissionBoundaries } from "./permission-boundaries/Canvas";
import { Canvas as IdentityAndDelegation } from "./identity-and-delegation/Canvas";

/** Each lesson's animated diagram, keyed by lesson id. */
export const CANVASES: Record<string, ComponentType<{ scene: string }>> = {
  "short-lived-credentials": ShortLivedCredentials,
  "prompt-injection": PromptInjection,
  "denial-of-wallet": DenialOfWallet,
  "least-privilege-for-coding-agents": LeastPrivilegeForCodingAgents,
  "agent-identity": AgentIdentity,
  "credential-lifecycle": CredentialLifecycle,
  "trust-boundaries": TrustBoundaries,
  "budgets-and-backpressure": BudgetsAndBackpressure,
  "permission-boundaries": PermissionBoundaries,
  "identity-and-delegation": IdentityAndDelegation,
  hashing: Hashing,
};
