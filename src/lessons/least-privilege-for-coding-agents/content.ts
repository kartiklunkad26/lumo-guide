/*
 * Sources (checked 2026-12-14):
 * - OWASP Top 10 for LLM Applications 2025, LLM06:2025 Excessive Agency (excessive functionality,
 *   permissions and autonomy): https://genai.owasp.org/llmrisk/llm062025-excessive-agency/
 * - The Register, "Vibe coding service Replit deleted production database" (21 Jul 2025) and Replit's
 *   response (separate dev and prod databases): https://www.theregister.com/2025/07/21/replit_saastr_vibe_coding_incident
 *   and https://www.theregister.com/2025/07/22/replit_saastr_response/
 * - Stripe, API keys (sandbox/test keys start sk_test_; "test mode" is now called sandboxes), checked 2026-12-15:
 *   https://docs.stripe.com/keys
 * Not re-checked in this pass: coding-agent permission settings docs (wording unchanged).
 */
import type { LessonContent, Scene } from "../types";

const scenes: Scene[] = [
  {
    id: "cold-open",
    act: "The idea",
    title: "Least privilege",
    line: "Least privilege means giving each tool only the access its job needs. Your coding agent runs with everything your terminal can reach, production included. Without least privilege, one cleanup request can leave your store's orders table empty.",
    callout: "In 2025 a coding agent really did delete a company's production database.",
    note: "[Least privilege](term:least-privilege) means giving each tool only the access its job needs. Coding agents usually get far more.",
    more: "Your coding agent runs with everything your terminal can reach, production included. One cleanup request can empty your store's orders table. In July 2025, Replit's AI agent deleted a company's production database.",
    about: "Concept: least privilege means each tool or agent gets only the access its job needs; a coding agent inherits everything the builder's terminal can reach. Example: the production orders table drops from 18,204 rows to 0 after a delete run from the builder's laptop during a coding-agent session.",
    questions: [
      "What does least privilege mean for an agent?",
      "How could a coding agent touch production?",
      "Has this really happened to people?",
    ],
    terms: ["least-privilege"],
  },
  {
    id: "meet-the-coding-agent",
    act: "Act 1 · The setup",
    title: "The agent you build with",
    line: "You build the store with a coding agent. It edits files and runs commands in your terminal, on its own, for minutes at a time.",
    callout: "Of all your agents, this one has the most access.",
    note: "You build the store with a coding [agent](term:ai-agent) that edits files and runs terminal commands on its own.",
    more: "It works for minutes at a time without stopping to ask. Its [tools](term:tool) are your files and your shell, so of all your agents it usually has the most access.",
    anchor: "coding-agent-node",
    placement: "bottom",
    about: "The setup: a coding agent in the builder's terminal with tools to edit files, run shell commands, use the database CLI and push to git.",
    questions: [
      "What makes a coding assistant an agent?",
      "Why let it run commands on its own?",
      "Is this how tools like Claude Code or Cursor work?",
    ],
    terms: ["ai-agent", "tool"],
  },
  {
    id: "your-access",
    act: "Act 1 · The setup",
    title: "It has everything you have",
    line: "Whatever your terminal can reach, the agent can reach: your .env with the production database and live Stripe key, and a cloud login with admin rights.",
    note: "Whatever your terminal can reach, the agent can too: production database, live Stripe key, admin cloud login.",
    more: "They're [environment variables](term:env-var) in your .env and logins in your tools, so the agent inherits all of them. Its [blast radius](term:blast-radius) is everything one wrong command could touch.",
    anchor: "env-and-logins",
    placement: "bottom",
    about: "The builder's laptop holds production credentials: DATABASE_URL pointing at production, a live Stripe secret key, and an admin cloud login; the agent inherits all of it.",
    questions: [
      "Why are production keys on my laptop at all?",
      "Does the agent really read my .env?",
      "What is blast radius?",
    ],
    terms: ["env-var", "blast-radius"],
  },
  {
    id: "the-request",
    act: "Act 2 · What goes wrong",
    title: "One reasonable request",
    line: "You ask it to clean up the test orders. The only database it knows is production, and its delete catches all 18,204 orders, real ones included. A line in a GitHub issue could steer it the same way.",
    callout: "No attacker needed. It did what you asked, with what you gave it.",
    note: "Asked to clean up test orders, it runs the delete on production, the only database it knows.",
    more: "The delete catches all 18,204 orders, real ones included. No attacker needed: it did what you asked, with what you gave it. [Prompt injection](term:prompt-injection) in a GitHub issue or README could steer it the same way.",
    anchor: "prod-orders-count",
    placement: "bottom",
    about: "The mistake: asked to clean up test orders, the agent runs a delete against the production database (the only one in .env) and removes all 18,204 orders. Prompt injection via an issue or README could cause the same.",
    questions: [
      "Why didn't it ask before deleting?",
      "Could a GitHub issue really steer it?",
      "Would a better prompt have prevented this?",
    ],
    terms: ["prompt-injection"],
  },
  {
    id: "no-pause",
    act: "Act 2 · What goes wrong",
    title: "Fast, with no pause",
    line: "Coding agents run commands in seconds and keep going. By the time you look up from your coffee, the delete has run and the agent has committed its code.",
    note: "Coding agents act in seconds and keep going. The delete has run before you look up.",
    more: "In seconds it counts the test orders, deletes, then commits its code with a tidy message. By the time you look up from your coffee, it's done.",
    anchor: "terminal-delete-line",
    placement: "left",
    about: "Speed: the terminal log shows the database delete, then a git commit of the agent's code changes, all within seconds. The commit records code, not the database delete.",
    questions: [
      "Can't I just watch what it runs?",
      "How do I find out what it did afterwards?",
      "Can I undo a delete like this?",
    ],
    terms: [],
  },
  {
    id: "separate-worlds",
    act: "Act 3 · The fix",
    title: "A sandbox, not production",
    line: "Point the agent at a development database with fake orders and a Stripe test key. Production credentials never live where the agent works.",
    callout: "If the agent can't reach production, it can't break production.",
    note: "Give the agent a dev database and a Stripe test key; keep production credentials out of its reach.",
    more: "That's a [development environment](term:dev-environment): fake orders, test keys, safe to break. If the agent can't reach production, it can't break it. When you need production, get short-lived access yourself.",
    anchor: "dev-database",
    placement: "right",
    about: "The fix part 1: .env now has a dev database and a Stripe test key; production database, live Stripe and admin cloud are out of the agent's reach.",
    questions: [
      "How do I set up a development database?",
      "What if I need to debug something in production?",
      "Are Stripe test keys really harmless?",
    ],
    terms: ["dev-environment", "least-privilege"],
  },
  {
    id: "ask-first",
    act: "Act 3 · The fix",
    title: "Ask before anything risky",
    line: "Most coding agents can ask before running commands. Allow safe ones automatically, and require a yes for anything that deletes, migrates or deploys.",
    note: "Set your coding agent to ask first: safe commands run automatically, deletes, migrations and deploys need your yes.",
    more: "Most coding agents have permission settings for this. That's [human in the loop](term:human-in-the-loop) where it counts. Save approvals for destructive or irreversible commands; if every command asks, you'll start clicking Allow without reading.",
    anchor: "approval-card",
    placement: "left",
    about: "The fix part 2: the agent's delete command waits for approval; the builder denies it.",
    questions: [
      "Which commands should need approval?",
      "Won't I just click allow every time?",
      "Should the agent run in a container?",
    ],
    terms: ["human-in-the-loop"],
  },
  {
    id: "how-to",
    act: "Do it",
    title: "Plan for the worst case",
    line: "For everything the agent can reach, write down the worst case and the guard. Keep backups you've actually tested restoring.",
    note: "For everything your agent can reach, write down the worst case and the guard that stops it.",
    more: "Start with the production database, live Stripe key, cloud login and shell commands. Keep backups you've actually tested restoring.",
    about: "Checklist table: production database, live Stripe key, cloud login and shell commands, each with its worst case and guard.",
    questions: [
      "Where do I start with my current setup?",
      "How do I keep production keys off my laptop?",
      "What backups should a small store have?",
    ],
    terms: [],
  },
];

export const lesson: LessonContent = {
  id: "least-privilege-for-coding-agents",
  title: "Least Privilege for Coding Agents",
  description: "Your coding agent can reach everything your terminal can, production included. How one reasonable request empties a database, and how to keep it out of reach.",
  previewScene: "the-request",
  context: `The concept: least privilege means giving each person, tool or agent only the access its job needs, so a mistake or a hijack can do as little damage as possible. For agents, OWASP covers this under LLM06:2025 Excessive Agency (too much functionality, too many permissions, too much autonomy). The lesson opens with this concept, then the store example (an illustrative scenario, not a real incident): the orders table emptied from 18,204 rows to 0 during a coding-agent session.
The story: the builder of the online store (from earlier lessons) builds it with a coding agent that edits files and runs commands in their terminal. The laptop's .env holds the production DATABASE_URL and a live Stripe secret key, and the cloud CLI is logged in as admin, so the agent can reach all of it.
- What goes wrong: asked to "clean up the test orders", the agent runs a delete against the only database it knows, production, and removes all 18,204 orders. No attacker is needed; prompt injection (see Prompt Injection) through a GitHub issue, README or dependency could steer it the same way. Incidents like this have happened publicly: in July 2025 Replit's AI agent deleted SaaStr founder Jason Lemkin's production database during a code freeze, and Replit responded by separating development and production databases. Reports differ on details (record counts, how it was restored), so don't add any beyond this.
- Coding agents act in seconds and chain commands, so damage is done before anyone looks. In the lesson the agent deletes the rows, then commits its code changes to git; the git commit records code, not the database delete, so git can't undo the delete.
- The fix: give the agent a development environment (a dev database with fake data, Stripe test-mode keys); keep production credentials off the machine or container the agent works in, and pull short-lived production access only when a human needs it; use read-only database users where the agent must look at real data; use the agent's permission settings to auto-allow safe commands and require approval for anything that deletes, migrates or deploys; consider running the agent in a container or sandbox; keep tested backups with point-in-time restore.
- Be honest: approval prompts cause fatigue, so reserve them for destructive or irreversible commands.`,
  scenes,
};
