/*
 * Sources (checked 2026-12-14; leak-speed sources added 2026-12-15):
 * - Sysdig, "LLMjacking: Stolen Cloud Credentials Used in New AI Attack" (May 2024). Estimates over $46,000/day
 *   of LLM cost if undetected (worst case across 4 regions; an estimate, not an observed bill):
 *   https://sysdig.com/blog/llmjacking-stolen-cloud-credentials-used-in-new-ai-attack/
 * - Vercel, "Vercel April 2026 security incident" bulletin (non-sensitive env vars readable; rotate them):
 *   https://vercel.com/kb/bulletin/vercel-april-2026-security-incident
 * - OWASP Non-Human Identities Top 10 2025, NHI7 (long-lived secrets):
 *   https://owasp.org/www-project-non-human-identities-top-10/2025/top-10-2025
 * - Palo Alto Networks Unit 42, EleKtra-Leak (2023): an actor detected and used IAM keys exposed on public GitHub
 *   "within five minutes of their initial exposure" (checked 2026-12-15):
 *   https://unit42.paloaltonetworks.com/malicious-operations-of-exposed-iam-keys-cryptojacking/
 * - Orca Security, 2023 Honeypotting in the Cloud Report (AWS key on GitHub used within about 2 minutes):
 *   https://orca.security/wp-content/uploads/2023/06/Orca-Security-2023-Honeypotting-in-the-Cloud-Report-Attacker-Tactics-and-Techniques-Revealed.pdf
 * Not re-checked in this pass: Vercel OIDC federation docs, AWS STS docs, @vercel/oidc-aws-credentials-provider
 * (wording unchanged).
 */
import type { LessonContent, Scene } from "../types";

const scenes: Scene[] = [
  {
    id: "cold-open",
    act: "The idea",
    title: "Short-lived credentials",
    line: "A credential proves to a service that a request is really from you. Many never expire, so a leaked copy keeps working until you notice. A short-lived one expires on its own, usually within the hour. Researchers estimate a stolen cloud key used for AI can cost over $46,000 a day.",
    note: "Many credentials never expire, so a leaked copy keeps working. A [short-lived](term:short-lived) one usually expires within the hour.",
    more: "A credential proves to a service that a request is really from you. One with no expiry is a [long-lived credential](term:long-lived): it works until you notice. Researchers at Sysdig estimate a stolen cloud key used for AI can cost over $46,000 a day.",
    about: "Concept: credentials prove who is calling; long-lived ones never expire, short-lived ones expire on their own (about an hour). Example: an AWS billing alert for about $46k in a day, matching Sysdig's estimate of LLMjacking cost with a stolen key.",
    questions: [
      "What counts as a credential?",
      "How does a bill get this big this fast?",
      "Wouldn't AWS stop it automatically?",
    ],
    terms: ["long-lived", "short-lived"],
  },
  {
    id: "meet-the-app",
    act: "Act 1 · The problem",
    title: "Meet your support agent",
    line: "Your online store has a support agent that answers customers in a chat on your site. It runs on Vercel and calls Claude through Amazon Bedrock, and AWS needs to know each request is really from you.",
    note: "Your agent runs on [Vercel](term:vercel) and calls Claude on [Amazon Bedrock](term:bedrock); [AWS](term:aws) must know each request is yours.",
    more: "Your store's support agent answers customers in the chat on your site. Bedrock bills each request per token to your AWS account, so AWS needs proof a request is really from you before it does any work.",
    anchor: "request-line",
    placement: "top",
    about: "The setup: an online store's support agent, running on Vercel, calls Claude on Amazon Bedrock in the builder's AWS account.",
    questions: [
      "What is Bedrock, and why go through AWS?",
      "Why does AWS need proof the request is from me?",
      "Is this setup common for AI agents?",
    ],
    terms: ["vercel", "aws", "bedrock"],
  },
  {
    id: "the-key",
    act: "Act 1 · The problem",
    title: "The easy way: an access key",
    line: "You create an AWS access key, paste it into your environment variables once, and it just works. The key never expires, and it works for whoever holds it.",
    note: "An [AWS access key](term:access-key) pasted into your [environment variables](term:env-var) never expires and works for whoever holds it.",
    more: "It's the easy way, and many tutorials start here: create the key, paste it once, and everything just works. Long-term AWS keys start with AKIA and stay valid until someone deletes them.",
    anchor: "env-access-key",
    placement: "bottom",
    about: "A long-lived AWS access key (AKIA…) stored in Vercel environment variables.",
    questions: [
      "Why is an env var bad if it's encrypted?",
      "What does AKIA at the start of the key mean?",
      "Why do tutorials tell you to do it this way?",
    ],
    terms: ["api-key", "access-key", "env-var"],
  },
  {
    id: "copies",
    act: "Act 1 · The problem",
    title: "Keys get copied",
    line: "Your laptop's .env, a GitHub repo, a teammate's Slack DM, CI logs. Every copy is a working key, and six copies means six ways in.",
    note: "A [long-lived](term:long-lived) key gets copied: your laptop, a repo, Slack, CI logs. Every copy is a working key.",
    more: "Your laptop's .env, a GitHub repo, a teammate's Slack DM, CI logs, an old staging app. That's [secret sprawl](term:secret-sprawl): six copies means six ways in, and you may not know where they all are.",
    anchor: "key-copies",
    placement: "top",
    about: "Long-lived keys spread to many places; each copy is fully usable.",
    questions: [
      "How do keys end up in so many places?",
      "Is a private GitHub repo safe enough?",
      "How would I find every copy of my key?",
    ],
    terms: ["long-lived", "secret-sprawl"],
  },
  {
    id: "the-leak",
    act: "Act 2 · The leak",
    title: "One copy is enough",
    line: "A key pushed to a public repo can be found and used by bots within minutes. And sometimes the platform holding your environment variables gets breached; it doesn't even have to be your mistake.",
    note: "Bots find keys in [public repos](term:public-repo) within minutes, and a [platform breach](term:platform-breach) can expose your environment variables.",
    more: "It doesn't have to be your mistake. In April 2026, Vercel told customers to rotate environment variables not marked sensitive. [Secret scanning](term:secret-scanning) helps, but attackers run their own scanners.",
    anchor: "copy-github-repo",
    placement: "top",
    about: "How keys leak: public GitHub repos scraped in minutes, and platform breaches (e.g. the April 2026 Vercel incident where customers were told to rotate env vars).",
    questions: [
      "How do scrapers find keys so fast?",
      "What happened in the Vercel incident?",
      "What should I do first if my key leaks?",
    ],
    terms: ["public-repo", "secret-scanning", "platform-breach"],
  },
  {
    id: "llmjacking",
    act: "Act 2 · The leak",
    title: "LLMjacking",
    line: "An attacker uses your key from anywhere. AWS can't tell them apart from you, so it lets them run Claude on your account. The key still works tomorrow, and next month too.",
    note: "[LLMjacking](term:llmjacking): anyone holding your key runs Claude on your AWS bill. AWS can't tell them from you.",
    more: "Attackers use stolen keys from anywhere, often to resell the AI access. The key still works tomorrow, and next month too. Sysdig estimated this can cost over $46,000 a day.",
    anchor: "bedrock-access-granted",
    placement: "right",
    about: "Attackers use stolen keys to run or resell LLM access on the victim's account; bills can reach tens of thousands of dollars per day.",
    questions: [
      "Why would anyone want my AI access?",
      "Can I cap my AWS bill to stop this?",
      "How would I notice this happening?",
    ],
    terms: ["llmjacking"],
  },
  {
    id: "prove-who-you-are",
    act: "Act 3 · The fix",
    title: "Prove who you are, every time",
    line: "Instead of carrying a key, the app shows a signed identity token from Vercel. AWS STS checks it and hands back short-lived credentials. No secret to paste anywhere.",
    note: "Vercel signs an [identity token](term:identity-token) for your deployment. [AWS STS](term:sts) checks it and returns [short-lived](term:short-lived) credentials.",
    more: "This is [OIDC](term:oidc). Instead of carrying a key, your app shows a signed badge (team, project, environment) and gets a pass that lasts about an hour. There's no secret to paste anywhere.",
    anchor: "sts-node",
    placement: "left",
    about: "OIDC federation: Vercel issues a signed identity token (team, project, environment); AWS STS verifies it and returns short-lived credentials (~1 hour).",
    questions: [
      "What's OIDC, in plain words?",
      "What's inside the badge Vercel signs?",
      "Who checks the badge, and how?",
    ],
    terms: ["oidc", "identity-token", "sts", "short-lived"],
  },
  {
    id: "replay-the-leak",
    act: "Act 3 · The fix",
    title: "Same leak, different ending",
    line: "Leaks can still happen. But a stolen short-lived credential stops working when it expires, usually within the hour, not when you notice.",
    note: "Leaks still happen, but a stolen short-lived credential stops working when it expires, usually within the hour.",
    more: "The attacker's copy is denied once it expires, while your app keeps getting fresh ones. Short-lived isn't unstealable: still give the role [least privilege](term:least-privilege), and scope its [trust policy](term:trust-policy) to your project and environment.",
    anchor: "sts-denied",
    placement: "left",
    about: "Replaying the leak with short-lived credentials: they expire (at most about an hour after issue), the attacker is rejected, the bill stays flat.",
    questions: [
      "What if someone steals the short-lived one?",
      "Why does an hour make such a difference?",
      "What does scoping the role mean?",
    ],
    terms: ["least-privilege", "trust-policy"],
  },
  {
    id: "side-by-side",
    act: "Recap",
    title: "Long-lived vs short-lived",
    line: "Same app, same cloud. The difference is how long a stolen credential keeps working.",
    note: "Same app, same cloud. The difference is how long a stolen credential keeps working.",
    more: "A [long-lived](term:long-lived) key works until you revoke it, lives wherever it was copied, and a leak can mean a huge bill. [Short-lived](term:short-lived) credentials are issued fresh, expire in about an hour, and take three setup steps, done once.",
    about: "Comparison table: lifespan, where it lives, what happens if leaked, setup effort.",
    questions: [
      "Is short-lived always the better choice?",
      "Does this apply to my Stripe or OpenAI keys?",
      "Are there downsides to short-lived credentials?",
    ],
    terms: ["long-lived", "short-lived"],
  },
  {
    id: "how-to",
    act: "Do it",
    title: "Three steps, once",
    line: "Add Vercel as an identity provider in AWS, create a role that trusts only your project, and use Vercel's AWS credentials helper in your code. Then delete the old access key.",
    note: "Trust Vercel as an [identity provider](term:identity-provider) in AWS, and create an [IAM role](term:iam-role) only your project can use.",
    more: "In AWS IAM, add Vercel's OIDC issuer under Identity providers. Scope the role's trust policy to your team, project and production, and let it call Bedrock only. Use @vercel/oidc-aws-credentials-provider in your code, then delete the old access key.",
    about: "How to switch: AWS IAM OIDC provider for Vercel, a role whose trust policy is scoped to the team/project/environment, and @vercel/oidc-aws-credentials-provider in code.",
    questions: [
      "How much work is the switch?",
      "Does this work on Vercel's free plan?",
      "What happens to my old access key?",
    ],
    terms: ["identity-provider", "iam-role"],
  },
];

export const lesson: LessonContent = {
  id: "short-lived-credentials",
  title: "Short-Lived Credentials",
  description: "Why the cloud key behind your support agent can turn into a $46k-a-day bill, and how short-lived credentials stop it.",
  previewScene: "llmjacking",
  context: `The concept: a credential (API key, access key, token) proves to a service that a request comes from you. Long-lived credentials never expire on their own; short-lived credentials expire by themselves, usually within an hour, so a stolen copy soon stops working. OWASP's Non-Human Identities Top 10 (NHI7:2025) lists long-lived secrets as a top risk. The lesson opens with this concept, then the example: an AWS billing alert of about $46k in a day. That figure matches Sysdig's 2024 estimate (over $46,000 a day if undetected, worst case across four regions); it is an estimate, not a specific victim's bill, so don't present it as a real incident.
The story: an online store's support agent (a Next.js app on Vercel that answers customers in a chat on the site) calls Claude on Amazon Bedrock in the builder's AWS account. The same store and agent appear throughout the "Agent security readiness" journey.
- Long-lived AWS access keys (AKIA…) never expire, work for whoever holds them, and get copied everywhere (.env files, repos, Slack, CI logs). Keys pushed to public repos can be found and used within minutes (Unit 42's EleKtra-Leak research saw exposed AWS keys used within five minutes); platforms can be breached too (in the April 2026 Vercel incident, which started with a compromised third-party AI tool, environment variables not marked "sensitive" could be read, and Vercel told customers to rotate them). Attackers use stolen keys for "LLMjacking": running or reselling LLM access on the victim's bill, which Sysdig estimated can reach tens of thousands of dollars a day.
- The fix is OIDC federation: Vercel issues a signed identity token per deployment (team, project, environment). AWS STS verifies it against a role whose trust policy is scoped to that project/environment and returns short-lived credentials (about an hour). Nothing long-lived is stored. Setup: add Vercel's OIDC issuer as an IAM identity provider, create a scoped role, use @vercel/oidc-aws-credentials-provider, then delete the old key.
- Be honest: short-lived credentials can still be stolen. A stolen one works until it expires: up to about an hour if taken right after it's issued, less if taken later. Scoping the role still matters. Third-party keys (Stripe, Supabase, LLM provider keys) are still long-lived secrets and need care.`,
  scenes,
};
