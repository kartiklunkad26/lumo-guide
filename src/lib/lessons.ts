import type { SceneId } from "./scenes";

export type Lesson = {
  slug: string;
  title: string;
  tagline: string;
  topic: string;
  status: "live" | "soon";
  /** Scene to show as the card preview (live lessons only). */
  previewScene?: SceneId;
};

export const LESSONS: Lesson[] = [
  {
    slug: "the-key-that-never-expires",
    title: "The Key That Never Expires",
    tagline:
      "Why a cloud access key in your env vars can turn into a $46k bill overnight, and how short-lived credentials stop it.",
    topic: "Secrets & credentials",
    status: "live",
    previewScene: "llmjacking",
  },
  {
    slug: "prompt-injection",
    title: "When Your AI Reads the Wrong Instructions",
    tagline: "Prompt injection: how text hidden in a web page or email can steer your app's AI.",
    topic: "Prompt injection",
    status: "soon",
  },
  {
    slug: "agent-permissions",
    title: "Don't Give the Agent Every Key",
    tagline: "Least privilege for AI agents and the tools they can call.",
    topic: "Agents & tools",
    status: "soon",
  },
  {
    slug: "coding-tools-and-secrets",
    title: "What Your Coding Assistant Can See",
    tagline: "Keeping secrets out of the files and terminals your AI coding tool reads.",
    topic: "AI coding tools",
    status: "soon",
  },
];
