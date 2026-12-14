import { getVercelOidcToken } from "@vercel/oidc";
import { checkBotId } from "botid/server";
import OpenAI from "openai";
import type { ChatCompletionMessageParam } from "openai/resources/chat/completions";
import { LESSONS } from "@/lessons";
import { isHiddenLesson } from "@/lessons/hidden";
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

// Caps a hung model stream; a full reply normally takes a few seconds.
export const maxDuration = 60;

function isChatTurn(m: unknown): m is ChatTurn {
  if (!m || typeof m !== "object") return false;
  const { role, content } = m as Record<string, unknown>;
  return (role === "user" || role === "assistant") && typeof content === "string";
}

const invalid = () => Response.json({ error: "Invalid request." }, { status: 400 });

export async function POST(req: Request) {
  // Reject scripts and bots before doing any model work. BotID needs Vercel's
  // request context, so it only runs on Vercel deployments.
  if (process.env.VERCEL) {
    const { isBot } = await checkBotId();
    if (isBot) return Response.json({ error: "Access denied." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return invalid();
  }
  if (!body || typeof body !== "object") return invalid();
  // `stream`: the side chat sets it to get plain text as it's generated. Without it the
  // route returns one JSON { reply }, which the chat evals rely on.
  const { lessonId, messages, currentScene, stream } = body as Record<string, unknown>;
  const lesson =
    typeof lessonId === "string" && Object.hasOwn(LESSONS, lessonId) && !isHiddenLesson(lessonId)
      ? LESSONS[lessonId]
      : null;
  const sceneIds = lesson?.scenes.map((s) => s.id) ?? [];
  if (
    !lesson ||
    typeof currentScene !== "string" ||
    !sceneIds.includes(currentScene) ||
    !Array.isArray(messages) ||
    !messages.every(isChatTurn)
  ) {
    return invalid();
  }

  const history = messages
    .filter((m) => m.content.trim())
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

  const params = {
    model: MODEL,
    messages: convo,
    max_tokens: 600,
    temperature: 0.4,
    // Short answers don't need thinking; this keeps replies fast and cheap.
    reasoning_effort: "none" as const,
    // AI Gateway extension (not in the OpenAI SDK types): only these providers, Baseten first.
    ...{ providerOptions: { gateway: { only: PROVIDERS, order: PROVIDERS } } },
  };

  try {
    if (stream === true) {
      // Gateway errors (auth, missing model, rate limit) throw here, before any text
      // is sent, so they still get the JSON error responses below. req.signal stops
      // the model call when the viewer leaves the scene or asks again.
      const completion = await openai.chat.completions.create({ ...params, stream: true }, { signal: req.signal });
      const encoder = new TextEncoder();
      const body = new ReadableStream<Uint8Array>({
        async start(controller) {
          try {
            for await (const chunk of completion) {
              const text = chunk.choices[0]?.delta?.content;
              if (text) controller.enqueue(encoder.encode(text));
            }
            controller.close();
          } catch (err) {
            // Mid-stream failure: the status is already 200, so erroring the stream is
            // how the client finds out. Client aborts aren't worth logging.
            if (!req.signal.aborted) {
              console.error(
                "AI Gateway stream error",
                err instanceof Error ? err.name : "unknown",
                err instanceof OpenAI.APIError ? err.status : "",
              );
            }
            controller.error(err);
          }
        },
        cancel() {
          completion.controller.abort();
        },
      });
      return new Response(body, {
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
          "X-Accel-Buffering": "no",
        },
      });
    }

    const response = await openai.chat.completions.create(params);
    const reply = (response.choices[0]?.message?.content ?? "").trim();
    return Response.json({ reply });
  } catch (err) {
    // The viewer moved on before the model answered; nobody is listening.
    if (req.signal.aborted) return new Response(null, { status: 499 });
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
