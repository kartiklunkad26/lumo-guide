/*
 * Sources (checked 2026-12-14):
 * - OWASP Top 10 for LLM Applications 2025, LLM10:2025 Unbounded Consumption. Lists
 *   "Denial of Wallet (DoW)" as a named example: https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/
 * - Kelly, Glavin, Barrett, "Denial of Wallet: Defining a Looming Threat to Serverless Computing" (2021):
 *   https://arxiv.org/abs/2104.08031
 * - Vercel, "Mitigating denial of wallet risks": https://vercel.com/blog/mitigating-denial-of-wallet-risks-with-vercel
 * - MCP specification, Authorization (optional; for HTTP transports; based on OAuth 2.1):
 *   https://modelcontextprotocol.io/specification/latest/basic/authorization
 * - lumo.guide's own limits (10 req/min per IP, $25/month AI Gateway budget, $1/day cap, BotID):
 *   user-approved values, configured by platform. Keep in sync with platform's config.
 * Not re-checked in this pass: Vercel BotID and AI Gateway budget docs (wording unchanged).
 */
import type { LessonContent, Scene } from "../types";

const scenes: Scene[] = [
  {
    id: "cold-open",
    act: "The idea",
    title: "Denial of wallet",
    line: "Denial of wallet means hurting you through your bill instead of breaking in. AI is billed per use, so anyone who can make your agent work can make you pay. For your store, that can mean an AI bill of $40 a week becoming $8,420.",
    callout: "OWASP lists it under LLM10, Unbounded Consumption.",
    note: "[Denial of wallet](term:denial-of-wallet) is running up your usage-based bill on purpose. Nobody has to break in.",
    more: "AI is billed per use, so anyone who can make your agent work can make you pay. For your store, a $40-a-week AI bill becomes $8,420. OWASP lists it under LLM10, Unbounded Consumption.",
    about: "Concept: denial of wallet means running up someone's usage-based bill on purpose; no breach or stolen key needed. OWASP lists it under LLM10:2025 Unbounded Consumption. Example: the store's AI bill jumps from about $40 a week to $8,420.",
    questions: [
      "What is Unbounded Consumption in the OWASP list?",
      "How can a bill jump without a hack?",
      "Who would bother doing this?",
    ],
    terms: ["denial-of-wallet"],
  },
  {
    id: "two-doors",
    act: "Act 1 · The setup",
    title: "Two doors to your agent",
    line: "Customers reach your support agent two ways: the chat on your site, and an MCP server you publish so their own AI assistants can check on orders.",
    callout: "Both doors are open to anyone who finds them.",
    note: "Customers reach your support agent two ways: the chat on your site, and your [MCP server](term:mcp-server).",
    more: "You publish the MCP server so customers' own AI assistants can check on orders. Behind the chat box is an [endpoint](term:endpoint) anyone can call directly. Both doors are open to anyone who finds them.",
    anchor: "doors",
    placement: "right",
    about: "The setup: visitors use the support chat on the store's site; customers' AI assistants connect to the store's MCP server. Both lead to the support agent, which calls an AI model billed per token.",
    questions: [
      "What's an MCP server?",
      "Why publish an MCP server at all?",
      "Is the chat really open to anyone?",
    ],
    terms: ["mcp-server", "endpoint"],
  },
  {
    id: "every-call-costs",
    act: "Act 1 · The setup",
    title: "Every answer costs money",
    line: "Each question becomes one or more model calls, billed by the token. An agent that plans and looks things up can call the model several times for one question.",
    callout: "Agents multiply cost: one question, many model calls.",
    note: "Every question becomes one or more model calls, billed by the [token](term:ai-token). Agents can make several per question.",
    more: "An agent that plans and looks things up calls the model again for each step. Each call costs a fraction of a cent, and agents multiply it: one question, many calls.",
    anchor: "calls-per-question",
    placement: "left",
    about: "Cost model: one customer question fans out into several model calls; each is billed per token, fractions of a cent each.",
    questions: [
      "How much does one question cost?",
      "What's a token?",
      "Why do agents make more calls than a chatbot?",
    ],
    terms: ["ai-token"],
  },
  {
    id: "scripts",
    act: "Act 2 · What goes wrong",
    title: "Scripts don't use your chat box",
    line: "A script skips the chat box and calls the same address it uses behind the scenes, thousands of times an hour. Others connect to your MCP server pretending to be a customer's assistant.",
    callout: "No key was stolen. Your open doors are the access.",
    note: "Scripts skip the chat box and call its endpoint directly, thousands of times an hour, on your bill.",
    more: "Others connect to your MCP server pretending to be a customer's assistant. No key was stolen: your open doors are the access. That's [denial of wallet](term:denial-of-wallet).",
    anchor: "scripts",
    placement: "bottom",
    about: "The attack: scripts flood both doors (the chat's backend address and the MCP server), using the support agent as free AI; the bill meter accelerates.",
    questions: [
      "Why would someone use my agent instead of their own?",
      "How would I even notice?",
      "Is this the same as LLMjacking?",
    ],
    terms: ["denial-of-wallet"],
  },
  {
    id: "runaway-loop",
    act: "Act 2 · What goes wrong",
    title: "Loops that never stop",
    line: "Real customers can run up the bill too, with no attacker at all. A confusing question sends the agent round and round, calling the model again and again until something stops it.",
    callout: "Nobody meant this, so it isn't denial of wallet. Same bill, same fixes.",
    note: "A confusing question can send your agent round in circles, calling the model again until something stops it.",
    more: "Real customers can run up the bill with no attacker at all. Nobody meant it, so it isn't denial of wallet, but it's the same cost problem, under OWASP's broader LLM10, with the same fixes.",
    anchor: "loop-counter",
    placement: "bottom",
    about: "Runaway agent loop: one customer question makes the agent call the model dozens of times; nothing caps the steps. Not denial of wallet (no intent), but the same cost problem; OWASP's broader LLM10 Unbounded Consumption covers it.",
    questions: [
      "Why do agents get stuck in loops?",
      "How many steps should an agent get?",
      "Can a message make my agent loop on purpose?",
    ],
    terms: [],
  },
  {
    id: "layers",
    act: "Act 3 · The fix",
    title: "A lock for each door",
    line: "The chat gets a bot check and a per-visitor rate limit. The MCP server is called by software, not browsers, so it needs real sign-in and a limit per client. Step caps stop loops, and a budget caps the worst case.",
    callout: "A bot check only works where there's a browser. Your MCP server needs sign-in.",
    note: "Each door needs its own lock: [bot protection](term:bot-protection) for the browser chat, sign-in for your MCP server.",
    more: "Bot checks run in a browser, and MCP clients are software, so the MCP server needs [OAuth](term:oauth) sign-in and per-client limits. The chat also gets a per-visitor [rate limit](term:rate-limiting). A [step limit](term:step-limit) stops loops, and a [spend budget](term:spend-budget) caps the worst case.",
    anchor: "mcp-door-lock",
    placement: "right",
    about: "The fix: chat door gets bot protection and a rate limit; MCP door gets OAuth sign-in and per-client limits; the agent gets a step limit; the model a spend budget. Scripts are turned away at both doors.",
    questions: [
      "Why doesn't a bot check work for MCP?",
      "Won't a rate limit annoy real customers?",
      "What happens when the budget runs out?",
    ],
    terms: ["bot-protection", "rate-limiting", "oauth", "step-limit", "spend-budget"],
  },
  {
    id: "behind-the-scenes",
    act: "Do it",
    title: "This site does it too",
    line: "The guide you're chatting with runs behind the same layers for its one door: a bot check, a limit of 10 chat requests a minute per visitor, capped answer length, a $25 monthly budget and a $1 daily cap.",
    note: "The chat you're using sits behind the same layers: bot protection, rate limits, capped answers and budgets.",
    more: "Vercel BotID in front, 10 chat requests a minute per visitor, replies capped at 600 tokens, and an AI Gateway budget of $25 a month with a $1 daily cap. Start with whichever layer your app is missing.",
    about: "Worked example: lumo.guide's own chat uses Vercel BotID in front, a rate limit of 10 chat requests per minute per IP, replies capped at 600 tokens, an AI Gateway budget of $25 a month, and a $1-a-day cap.",
    questions: [
      "How do I add these to my own app?",
      "What does a budget cost to set up?",
      "Which of these does my MCP server need?",
    ],
    terms: [],
  },
];

export const lesson: LessonContent = {
  id: "denial-of-wallet",
  title: "Resource and Cost Limits",
  description: "How scripts and runaway loops can run up your agent's AI bill through the chat on your site or your MCP server, and the locks each door needs.",
  previewScene: "scripts",
  context: `The concept: denial of wallet (DoW) means running up someone's usage-based bill on purpose, so the cost does the damage even though nothing is breached or stolen. The term comes from serverless security and is named in the OWASP Top 10 for LLM Applications 2025 as an example under LLM10:2025 Unbounded Consumption. Unbounded Consumption is the broader category ("excessive and uncontrolled inferences"), which also covers denial of service, model extraction through the API and side channels; this lesson covers only the cost side. The lesson opens with the concept, then the example of the store's bill going from about $40 a week to $8,420 (an illustrative number, not a real incident).
The story: the online store's support agent (from earlier lessons) is reachable two ways: a support chat on the store's website (the page calls a backend address on the store's server) and an MCP server the store publishes so customers' AI assistants can check on orders. Each request triggers one or more model calls billed per token.
- Denial of wallet: scripts call the chat's backend address directly (skipping the chat box) or connect to the MCP server, thousands of times an hour, to use the agent as free AI or just to run up the bill. No breach or key theft is needed. LLMjacking (from Short-Lived Credentials) is the stolen-key version of the same economics.
- Agents multiply cost: planning and lookups can mean several model calls per question, and a confused agent can loop. A runaway loop from a real customer is not strictly denial of wallet (nobody intends it), but it's the same cost problem, falls under Unbounded Consumption, and has the same fixes.
- Why bot checks don't fit MCP: tools like BotID prove a real person's browser by running checks in that browser. MCP clients are other programs (customers' AI assistants) with no browser, so every legitimate client would look like a bot. The MCP door needs to know which client is calling instead.
- The fix differs per door. The browser chat: bot protection (e.g. Vercel BotID) and a per-visitor rate limit (e.g. a firewall rule). The MCP server is called by other software, not browsers, so bot checks don't apply: it needs authentication (authorization is optional in the MCP spec, but for remote HTTP servers the spec defines it based on OAuth 2.1) plus per-client rate limits and quotas. For both: step and token caps per task, and a spend budget with the provider or gateway, ideally with alerts.
- Worked example, true for this site: lumo.guide's chat uses Vercel BotID in front, a rate limit of 10 chat requests per minute per IP, replies capped at 600 tokens, an AI Gateway budget of $25 a month plus a $1-a-day cap, authenticated to the gateway with a short-lived OIDC token. lumo.guide has no MCP server.
- Be honest: IP rate limits can be bypassed with many IPs; budgets stop the bleeding but also stop the service.`,
  scenes,
};
