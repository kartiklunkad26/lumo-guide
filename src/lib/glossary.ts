// Plain-language definitions shown in the Brief. Shared across lessons so a
// term means the same thing everywhere it appears.

export const GLOSSARY = {
  vercel: {
    term: "Vercel",
    definition: "A hosting platform that runs your web app's code on its servers, so you don't manage machines yourself.",
  },
  aws: {
    term: "AWS",
    definition: "Amazon Web Services: Amazon's cloud of rented computers, storage and services, billed by how much you use.",
  },
  bedrock: {
    term: "Amazon Bedrock",
    definition: "An AWS service your app calls to use AI models like Claude, billed to your AWS account per request.",
  },
  "api-key": {
    term: "API key",
    definition: "A secret string your code sends with each request to prove it's allowed to use a service. Whoever has the string gets the access.",
  },
  "access-key": {
    term: "AWS access key",
    definition: "AWS's version of an API key: a key ID starting with AKIA plus a secret. It works until someone deletes it.",
  },
  "env-var": {
    term: "Environment variable",
    definition: "A setting your app reads when it runs, kept outside your code. A common home for secrets, but anyone who can read it can copy it.",
  },
  "long-lived": {
    term: "Long-lived credential",
    definition: "A secret with no built-in expiry. If it leaks, it keeps working until someone notices and revokes it.",
  },
  "secret-sprawl": {
    term: "Secret sprawl",
    definition: "Copies of the same secret spreading into files, chats, logs and repos over time. Each copy is another way in.",
  },
  "public-repo": {
    term: "Public repository",
    definition: "Code on GitHub that anyone on the internet can read, including bots that search it for keys.",
  },
  "secret-scanning": {
    term: "Secret scanning",
    definition: "Automated checks that spot keys in code and alert you or block the push. Attackers run their own scanners too.",
  },
  "platform-breach": {
    term: "Platform breach",
    definition: "An attacker breaks into a service you use and reaches what you stored there, such as your environment variables.",
  },
  llmjacking: {
    term: "LLMjacking",
    definition: "Using stolen cloud or AI credentials to run AI models on someone else's bill, often to resell the access.",
  },
  oidc: {
    term: "OIDC (OpenID Connect)",
    definition: "A standard way for one system to vouch for another's identity with a signed token that expires quickly.",
  },
  "identity-token": {
    term: "Identity token",
    definition: "A signed note saying who the caller is, here your team, project and environment. Editing it breaks the signature.",
  },
  sts: {
    term: "AWS STS",
    definition: "The AWS service that checks an identity token and hands back temporary credentials.",
  },
  "short-lived": {
    term: "Short-lived credential",
    definition: "A credential that expires on its own, usually within an hour, so a stolen copy soon stops working.",
  },
  "least-privilege": {
    term: "Least privilege",
    definition: "Giving each credential only the access it needs, so a leak can do as little damage as possible.",
  },
  "trust-policy": {
    term: "Trust policy",
    definition: "The rule on an AWS role that says exactly who may use it, for example only your project's production deployments.",
  },
  "identity-provider": {
    term: "Identity provider",
    definition: "The system that issues identity tokens. Here Vercel vouches for your deployments, and AWS is set up to trust it.",
  },
  "iam-role": {
    term: "IAM role",
    definition: "A set of AWS permissions a trusted caller can borrow for a short time, instead of holding a permanent key.",
  },

  // Agents and AI apps
  "ai-agent": {
    term: "AI agent",
    definition: "An AI model that can take actions through tools, such as reading email or issuing refunds, not just write text.",
  },
  tool: {
    term: "Tool",
    definition: "A function an agent is allowed to call, like look_up_order or delete_file. An agent can do whatever its tools can.",
  },
  prompt: {
    term: "Prompt",
    definition: "Everything the model reads at once: your instructions, the user's message and any data you pass in.",
  },
  "system-prompt": {
    term: "System prompt",
    definition: "Your app's standing instructions to the model. It guides behavior, but it isn't a security boundary.",
  },
  "prompt-injection": {
    term: "Prompt injection",
    definition: "Text that tricks a model into following someone else's instructions instead of yours.",
  },
  "indirect-prompt-injection": {
    term: "Indirect prompt injection",
    definition: "Injected instructions hidden in content the AI reads, like a web page, email or document, rather than typed by the user.",
  },
  "untrusted-content": {
    term: "Untrusted content",
    definition: "Anything an outsider could have written: emails, web pages, uploaded files, support tickets.",
  },
  "human-in-the-loop": {
    term: "Human in the loop",
    definition: "A person has to approve certain actions before the agent can carry them out.",
  },
  endpoint: {
    term: "Endpoint",
    definition: "A web address your app exposes for code to call. The chat box on your site calls one behind the scenes, and anyone can call it directly.",
  },
  "mcp-server": {
    term: "MCP server",
    definition: "A service that offers your product's tools to other people's AI assistants over the Model Context Protocol, so their assistant can, say, check an order.",
  },
  oauth: {
    term: "OAuth",
    definition: "A standard way to let an app or AI assistant use someone's account with limited permission, without sharing a password. MCP uses it for sign-in.",
  },
  "ai-token": {
    term: "Token (AI)",
    definition: "The small chunks of text a model reads and writes, roughly three quarters of a word each. AI providers bill by the token.",
  },
  "denial-of-wallet": {
    term: "Denial of wallet",
    definition: "Running up someone's usage-based bill on purpose, so the cost hurts even though nothing was stolen.",
  },
  "rate-limiting": {
    term: "Rate limiting",
    definition: "Capping how many requests one visitor can make in a time window, for example 10 a minute.",
  },
  "bot-protection": {
    term: "Bot protection",
    definition: "Checks that a request comes from a real person's browser rather than a script.",
  },
  "step-limit": {
    term: "Step limit",
    definition: "A cap on how many model calls or tool uses an agent gets for one task, so a confused agent can't loop forever.",
  },
  "spend-budget": {
    term: "Spend budget",
    definition: "A hard cap on how much a provider can charge you in a period. When it's reached, requests stop instead of the bill growing.",
  },
  "read-write-access": {
    term: "Read-only vs write access",
    definition: "Read-only tools can look but not change anything. Write tools can send, edit, pay or delete.",
  },
  "blast-radius": {
    term: "Blast radius",
    definition: "How much damage one mistake or one compromised credential can do.",
  },
  "shared-credential": {
    term: "Shared credential",
    definition: "One key or account used by several people or programs, so nobody can tell which of them did what.",
  },
  "audit-trail": {
    term: "Audit trail",
    definition: "A record of who did what and when. It only answers 'who' if each actor has its own identity.",
  },
  "non-human-identity": {
    term: "Non-human identity",
    definition: "Any identity used by software rather than a person: service accounts, API keys, bots and agents.",
  },
  "workload-identity": {
    term: "Workload identity",
    definition: "An identity for a piece of software, proven by the platform it runs on instead of by a stored secret.",
  },
  "dev-environment": {
    term: "Development environment",
    definition: "A separate setup with fake data and test keys, where mistakes cost nothing. Production is the real one your customers use.",
  },
  "restricted-key": {
    term: "Restricted API key",
    definition: "A key you create with only the permissions it needs, like 'refunds only'. Stripe and many other APIs support them.",
  },
  revocation: {
    term: "Revocation",
    definition: "Cancelling a credential so it stops working right away.",
  },
  hash: {
    term: "Hash",
    definition: "A function that turns any input into a short, fixed-size fingerprint. The same input always gives the same fingerprint, and there's no way to run it backwards.",
  },
  "sha-256": {
    term: "SHA-256",
    definition: "A widely used general-purpose hash. Ideal for checking files haven't changed; far too fast on its own for storing passwords.",
  },
  "password-cracking": {
    term: "Password cracking",
    definition: "Recovering passwords from stolen hashes by guessing: hash likely passwords and look for matching fingerprints.",
  },
  "credential-stuffing": {
    term: "Credential stuffing",
    definition: "Trying email and password pairs leaked from one site on many other sites, because people reuse passwords.",
  },
  salt: {
    term: "Salt",
    definition: "A random value stored next to each password hash and mixed in before hashing, so identical passwords get different fingerprints. It doesn't need to be secret.",
  },
  "password-hash": {
    term: "Password hashing",
    definition: "Hashing that's slow on purpose, like Argon2id or bcrypt, so every guess costs an attacker real time and memory.",
  },
  "quantum-computer": {
    term: "Quantum computer",
    definition: "A computer using quantum effects that could solve certain math problems far faster than today's machines, including the math behind key exchange and signatures.",
  },
} as const satisfies Record<string, { term: string; definition: string }>;

export type TermId = keyof typeof GLOSSARY;
