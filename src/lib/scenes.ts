export type SceneId =
  | "cold-open"
  | "meet-the-app"
  | "the-key"
  | "copies"
  | "the-leak"
  | "llmjacking"
  | "prove-who-you-are"
  | "replay-the-leak"
  | "side-by-side"
  | "how-to";

export type Scene = {
  id: SceneId;
  act: string;
  title: string;
  line: string;
  callout?: string;
  /** Short summary the chat model uses to pick a scene. */
  about: string;
  /** Suggested questions shown in the chat while this scene is on screen. */
  questions: string[];
};

export const SCENES: Scene[] = [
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
  },
  {
    id: "meet-the-app",
    act: "Act 1 · The problem",
    title: "Meet your app",
    line: "You built a chat app on Vercel. It calls Claude through AWS Bedrock. AWS needs to know each request is really from you.",
    about: "The setup: a Vercel app calling Claude on Amazon Bedrock in the builder's AWS account.",
    questions: [
      "What is Bedrock, and why go through AWS?",
      "Why does AWS need proof the request is from me?",
      "Is this setup common for AI apps?",
    ],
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
  },
];

export const SCENE_IDS = SCENES.map((s) => s.id) as [SceneId, ...SceneId[]];

export const sceneIndex = (id: SceneId) => SCENES.findIndex((s) => s.id === id);
