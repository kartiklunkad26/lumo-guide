import type { ComponentType } from "react";
import { Canvas as AgentIdentity } from "./agent-identity/Canvas";
import { Canvas as DenialOfWallet } from "./denial-of-wallet/Canvas";
import { Canvas as Hashing } from "./hashing/Canvas";
import { Canvas as LeastPrivilegeForCodingAgents } from "./least-privilege-for-coding-agents/Canvas";
import { Canvas as PromptInjection } from "./prompt-injection/Canvas";
import { Canvas as ShortLivedCredentials } from "./short-lived-credentials/Canvas";

/** Each lesson's animated diagram, keyed by lesson id. */
export const CANVASES: Record<string, ComponentType<{ scene: string }>> = {
  "short-lived-credentials": ShortLivedCredentials,
  "prompt-injection": PromptInjection,
  "denial-of-wallet": DenialOfWallet,
  "least-privilege-for-coding-agents": LeastPrivilegeForCodingAgents,
  "agent-identity": AgentIdentity,
  hashing: Hashing,
};
