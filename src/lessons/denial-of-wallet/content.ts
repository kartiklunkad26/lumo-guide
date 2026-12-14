import type { LessonContent, Scene } from "../types";

const scenes: Scene[] = [
  {
    id: "cold-open",
    act: "Cold open",
    title: "A bill, not a breach",
    line: "Nothing was hacked and no key leaked. Your store's AI bill still went from $40 a week to $8,420.",
    about: "Hook: the store's AI provider invoice jumps from about $40 a week to $8,420 with no breach or stolen key.",
    questions: [
      "How can a bill jump without a hack?",
      "Who would bother doing this?",
      "Would my provider warn me first?",
    ],
    terms: [],
  },
  {
    id: "two-doors",
    act: "Act 1 · The setup",
    title: "Two doors to your agent",
    line: "Customers reach your support agent two ways: the chat on your site, and an MCP server you publish so their own AI assistants can check on orders.",
    callout: "Both doors are open to anyone who finds them.",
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
    line: "Real customers can trigger it too. A confusing question sends the agent round and round, calling the model again and again until something stops it.",
    about: "Runaway agent loop: one customer question makes the agent call the model dozens of times; nothing caps the steps.",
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
    line: "The guide you're chatting with runs behind the same layers for its one door: a bot check, a per-visitor rate limit, capped answer length and a monthly budget.",
    about: "Worked example: lumo.guide's own chat uses Vercel BotID, a firewall rate limit of 10 requests per minute per IP, replies capped at 600 tokens, and a $10/month AI Gateway budget.",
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
  title: "Denial of Wallet",
  description: "How scripts and runaway loops can run up your agent's AI bill through the chat on your site or your MCP server, and the locks each door needs.",
  previewScene: "scripts",
  context: `The story: the online store's support agent (from earlier lessons) is reachable two ways: a support chat on the store's website (the page calls a backend address on the store's server) and an MCP server the store publishes so customers' AI assistants can check on orders. Each request triggers one or more model calls billed per token.
- Denial of wallet: scripts call the chat's backend address directly (skipping the chat box) or connect to the MCP server, thousands of times an hour, to use the agent as free AI or just to run up the bill. No breach or key theft is needed. LLMjacking (from Short-Lived Credentials) is the stolen-key version of the same economics.
- Agents multiply cost: planning and lookups can mean several model calls per question, and a confused agent can loop.
- Why bot checks don't fit MCP: tools like BotID prove a real person's browser by running checks in that browser. MCP clients are other programs (customers' AI assistants) with no browser, so every legitimate client would look like a bot. The MCP door needs to know which client is calling instead.
- The fix differs per door. The browser chat: bot protection (e.g. Vercel BotID) and a per-visitor rate limit (e.g. a firewall rule). The MCP server is called by other software, not browsers, so bot checks don't apply: it needs authentication (the MCP spec uses OAuth for remote servers) plus per-client rate limits and quotas. For both: step and token caps per task, and a spend budget with the provider or gateway, ideally with alerts.
- Worked example, true for this site: lumo.guide's chat uses Vercel BotID, a firewall rate limit of 10 requests per minute per IP, replies capped at 600 tokens, and a $10/month AI Gateway budget, authenticated to the gateway with a short-lived OIDC token. lumo.guide has no MCP server.
- Be honest: IP rate limits can be bypassed with many IPs; budgets stop the bleeding but also stop the service.`,
  scenes,
};
