// Every lesson's anchor labels, keyed by lesson id. Plain data, safe on the server.

import { ANCHORS as agentIdentity } from "./agent-identity/anchors";
import { ANCHORS as denialOfWallet } from "./denial-of-wallet/anchors";
import { ANCHORS as hashing } from "./hashing/anchors";
import { ANCHORS as leastPrivilegeForCodingAgents } from "./least-privilege-for-coding-agents/anchors";
import { ANCHORS as promptInjection } from "./prompt-injection/anchors";
import { ANCHORS as shortLivedCredentials } from "./short-lived-credentials/anchors";

export const ANCHOR_LABELS: Record<string, Record<string, string>> = {
  "short-lived-credentials": shortLivedCredentials,
  "prompt-injection": promptInjection,
  "denial-of-wallet": denialOfWallet,
  "least-privilege-for-coding-agents": leastPrivilegeForCodingAgents,
  "agent-identity": agentIdentity,
  hashing,
};
