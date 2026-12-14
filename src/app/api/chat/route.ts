import { getVercelOidcToken } from "@vercel/oidc";
import { checkBotId } from "botid/server";
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { LESSONS } from "@/lessons";
import type { LessonContent } from "@/lessons/types";

// Open-source model through Vercel AI Gateway, served by Baseten with Fireworks as backup.
// No stored API key: the gateway accepts this deployment's short-lived Vercel OIDC token.
const MODEL = process.env.AI_GATEWAY_MODEL || "deepseek/deepseek-v4.1-flash";
const PROVIDERS = ["baseten", "fireworks"];

function systemPrompt(lesson: LessonContent) {
  return `You are the guide inside lumo.guide, an interactive visual explainer. This lesson is "${lesson.title}".
Audience: new builders who ship apps and agents with AI but have no security background. Your job is the deep dive: the lesson moves at the viewer's own pace, and when they ask, you explain the thing in front of them in more depth than the Brief does. Be plain and warm: 3-6 short sentences, no jargon without a one-line explanation. Write plain text only: the chat shows no formatting, so no asterisks, headings or bullet lists.

${lesson.context}

The lesson's scenes, in order (the viewer moves between them with Back and Next; you can't change what's on screen):
${lesson.scenes.map((s, i) => `${i + 1}. "${s.title}": ${s.about}`).join("\n")}

Answer about the scene the viewer is on, and refer to what's on screen there. If a later scene covers the answer, you may say so by its title (for example "the scene 'Make every guess expensive' shows this"), but still answer the question now. If asked something unrelated to this topic, answer briefly and steer back.`;
}

// The OIDC token rotates, so read it fresh on every request.
async function getClient() {
  let token: string;
  try {
    token = await getVercelOidcToken();
  } catch {
    return null;
  }
  return new OpenAI({ apiKey: token, baseURL: "https://ai-gateway.vercel.sh/v1" });
}

type ChatTurn = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  // Reject scripts and bots before doing any model work. BotID needs Vercel's
  // request context, so it only runs on Vercel deployments.
  if (process.env.VERCEL) {
    const { isBot } = await checkBotId();
    if (isBot) return Response.json({ error: "Access denied." }, { status: 403 });
  }

  const { lessonId, messages, currentScene } = (await req.json()) as {
    lessonId: string;
    messages: ChatTurn[];
    currentScene: string;
  };
  const lesson = typeof lessonId === "string" && Object.hasOwn(LESSONS, lessonId) ? LESSONS[lessonId] : null;
  const sceneIds = lesson?.scenes.map((s) => s.id) ?? [];
  if (!lesson || !Array.isArray(messages) || !sceneIds.includes(currentScene)) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const history = messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && m.content?.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!history.length || history[0].role !== "user") {
    return Response.json({ error: "Conversation must start with a user message." }, { status: 400 });
  }
  // Tell the model which scene the viewer is looking at.
  const current = lesson.scenes.find((s) => s.id === currentScene)!;
  const last = history[history.length - 1];
  if (last.role === "user") {
    last.content = `${last.content}\n\n(Viewer is on the scene "${current.title}". On screen: ${current.about})`;
  }

  const openai = await getClient();
  if (!openai) {
    return Response.json(
      { error: "Chat isn't configured: no Vercel OIDC token. Locally, run `vercel env pull`." },
      { status: 500 },
    );
  }

  const convo: ChatCompletionMessageParam[] = [{ role: "system", content: systemPrompt(lesson) }, ...history];

  try {
    const response = await openai.chat.completions.create({
      model: MODEL,
      messages: convo,
      max_tokens: 600,
      temperature: 0.4,
      // Short answers don't need thinking; this keeps replies fast and cheap.
      reasoning_effort: "none",
      // AI Gateway extension (not in the OpenAI SDK types): only these providers, Baseten first.
      ...{ providerOptions: { gateway: { only: PROVIDERS, order: PROVIDERS } } },
    });
    const reply = (response.choices[0]?.message?.content ?? "").trim();
    return Response.json({ reply });
  } catch (err) {
    if (err instanceof OpenAI.AuthenticationError) {
      return Response.json(
        { error: "Chat isn't configured: AI Gateway rejected the OIDC token. Locally, run `vercel env pull`." },
        { status: 500 },
      );
    }
    if (err instanceof OpenAI.NotFoundError) {
      return Response.json(
        { error: `Model "${MODEL}" isn't available on AI Gateway.` },
        { status: 500 },
      );
    }
    if (err instanceof OpenAI.RateLimitError) {
      return Response.json({ error: "Too many questions at once. Try again in a moment." }, { status: 429 });
    }
    if (err instanceof OpenAI.APIError) {
      console.error("AI Gateway error", err.status, err.message);
      return Response.json({ error: `Model API error (${err.status}).` }, { status: 502 });
    }
    console.error(err);
    return Response.json({ error: "Chat isn't available right now." }, { status: 500 });
  }
}
