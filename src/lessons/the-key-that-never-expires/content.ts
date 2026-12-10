import type { LessonContent, Scene } from "../types";

const scenes: Scene[] = [
  {
    id: "cold-open",
    act: "Cold open",
    title: "A bill you didn't expect",
    line: "This happens to real builders. Let's rewind and see how.",
    about: "Hook: a surprise AWS billing alert for $46k in a day.",
    questions: [
      "How does a bill get this big this fast?",
      "Could this really happen to a small side project?",
      "Wouldn't AWS stop it automatically?",
    ],
    terms: [],
  },
  {
    id: "meet-the-app",
    act: "Act 1 · The problem",
    title: "Meet your support agent",
    line: "Your online store has a support agent that answers customers in a chat on your site. It runs on Vercel and calls Claude through AWS Bedrock, and AWS needs to know each request is really from you.",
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
    line: "You create an AWS access key, paste it into your env vars once, and it just works.",
    callout: "The key has no expiry date, and it has no idea who is holding it.",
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
    line: "Your laptop's .env, a GitHub repo, a teammate's Slack DM, CI logs. Every copy is a working key.",
    callout: "Six copies means six front doors.",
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
    line: "A key pushed to a public repo gets found by scrapers within minutes. And sometimes the platform holding your env vars gets breached; it doesn't even have to be your mistake.",
    callout: "You don't have to slip up. One copy just has to escape.",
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
    line: "An attacker uses your key from anywhere. AWS can't tell them apart from you, so it lets them run Claude on your account.",
    callout: "The key still works tomorrow, and next month too.",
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
    line: "Instead of carrying a key, the app shows a signed badge from Vercel. AWS checks it and hands back a pass that expires.",
    callout: "No secret to paste anywhere.",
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
    line: "Leaks can still happen. But a stolen pass works for minutes, not until you notice.",
    callout: "Short-lived isn't unstealable: still scope the role to your project and environment.",
    about: "Replaying the leak with short-lived credentials: they expire, the attacker is rejected, the bill stays flat.",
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
    line: "Add Vercel as an identity provider in AWS, create a role that trusts only your project, and use Vercel's AWS credentials helper in your code.",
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
  id: "the-key-that-never-expires",
  title: "The Key That Never Expires",
  description: "Why the cloud key behind your support agent can turn into a $46k bill overnight, and how short-lived credentials stop it.",
  previewScene: "llmjacking",
  context: `The story: an online store's support agent (a Next.js app on Vercel that answers customers in a chat on the site) calls Claude on Amazon Bedrock in the builder's AWS account. The same store and agent appear throughout the "Secure your first agent" journey.
- Long-lived AWS access keys (AKIA…) never expire, work for whoever holds them, and get copied everywhere (.env files, repos, Slack, CI logs). Public repos get scraped within minutes; platforms can be breached too (in April 2026 Vercel told customers to rotate environment variables after an incident). Attackers use stolen keys for "LLMjacking": running or reselling LLM access on the victim's bill, which can reach tens of thousands of dollars a day.
- The fix is OIDC federation: Vercel issues a signed identity token per deployment (team, project, environment). AWS STS verifies it against a role whose trust policy is scoped to that project/environment and returns short-lived credentials (about an hour). Nothing long-lived is stored. Setup: add Vercel's OIDC issuer as an IAM identity provider, create a scoped role, use @vercel/oidc-aws-credentials-provider, then delete the old key.
- Be honest: short-lived credentials can still be stolen, but only work briefly; scoping the role still matters. Third-party keys (Stripe, Supabase, LLM provider keys) are still long-lived secrets and need care.`,
  scenes,
};
