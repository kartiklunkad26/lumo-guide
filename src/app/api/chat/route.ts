import { getVercelOidcToken } from "@vercel/oidc";
import { checkBotId } from "botid/server";
import OpenAI from "openai";
import type {
  ChatCompletionMessageParam,
  ChatCompletionTool,
} from "openai/resources/chat/completions";
import { SCENES, SCENE_IDS, type SceneId } from "@/lib/scenes";

// Open-source model through Vercel AI Gateway, served by Baseten with Fireworks as backup.
// No stored API key: the gateway accepts this deployment's short-lived Vercel OIDC token.
const MODEL = process.env.AI_GATEWAY_MODEL || "deepseek/deepseek-v4.1-flash";
const PROVIDERS = ["baseten", "fireworks"];

const SYSTEM = `You are the guide inside an interactive visual explainer called "The Key That Never Expires".
Audience: new builders who ship apps with AI but have no security background. Be plain, warm and brief: 2-4 short sentences, no jargon without a one-line explanation, no markdown headings or bullet lists.

The story: a Next.js chat app on Vercel calls Claude on Amazon Bedrock in the builder's AWS account.
- Long-lived AWS access keys (AKIA…) never expire, work for whoever holds them, and get copied everywhere (.env files, repos, Slack, CI logs). Public repos get scraped within minutes; platforms can be breached too (in April 2026 Vercel told customers to rotate environment variables after an incident). Attackers use stolen keys for "LLMjacking": running or reselling LLM access on the victim's bill, which can reach tens of thousands of dollars a day.
- The fix is OIDC federation: Vercel issues a signed identity token per deployment (team, project, environment). AWS STS verifies it against a role whose trust policy is scoped to that project/environment and returns short-lived credentials (about an hour). Nothing long-lived is stored. Setup: add Vercel's OIDC issuer as an IAM identity provider, create a scoped role, use @vercel/oidc-aws-credentials-provider, then delete the old key.
- Be honest: short-lived credentials can still be stolen, but only work briefly; scoping the role still matters. Third-party keys (Stripe, Supabase, LLM provider keys) are still long-lived secrets and need care.

The viewer sees one animated diagram. Scenes:
${SCENES.map((s) => `- ${s.id}: ${s.about}`).join("\n")}

When a scene would help answer the question, call show_scene with the best match before you reply, then refer to what's on screen ("see how the meter jumps"). If no scene fits, just answer. If asked something unrelated to this topic, answer briefly and steer back.`;

const tools: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "show_scene",
      description:
        "Switch the viewer's animated diagram to a scene of the story. Use it whenever a scene illustrates your answer.",
      parameters: {
        type: "object",
        properties: {
          scene_id: { type: "string", enum: SCENE_IDS },
        },
        required: ["scene_id"],
        additionalProperties: false,
      },
    },
  },
];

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

  const { messages, currentScene } = (await req.json()) as {
    messages: ChatTurn[];
    currentScene: SceneId;
  };
  if (!Array.isArray(messages) || !(SCENE_IDS as string[]).includes(currentScene)) {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }

  const history = messages
    .filter((m) => (m.role === "user" || m.role === "assistant") && m.content?.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }));
  if (!history.length || history[0].role !== "user") {
    return Response.json({ error: "Conversation must start with a user message." }, { status: 400 });
  }
  // Tell the model where the viewer is.
  const last = history[history.length - 1];
  if (last.role === "user") {
    last.content = `${last.content}\n\n(Viewer is currently on scene "${currentScene}".)`;
  }

  const openai = await getClient();
  if (!openai) {
    return Response.json(
      { error: "Chat isn't configured: no Vercel OIDC token. Locally, run `vercel env pull`." },
      { status: 500 },
    );
  }

  const convo: ChatCompletionMessageParam[] = [{ role: "system", content: SYSTEM }, ...history];
  let scene: SceneId | null = null;

  try {
    for (let turn = 0; turn < 4; turn++) {
      const response = await openai.chat.completions.create({
        model: MODEL,
        messages: convo,
        tools,
        max_tokens: 600,
        temperature: 0.4,
        // Short answers don't need thinking; this keeps replies fast and cheap.
        reasoning_effort: "none",
        // AI Gateway extension (not in the OpenAI SDK types): only these providers, Baseten first.
        ...{ providerOptions: { gateway: { only: PROVIDERS, order: PROVIDERS } } },
      });

      const msg = response.choices[0]?.message;
      const calls = (msg?.tool_calls ?? []).filter((c) => c.type === "function");
      if (!msg || calls.length === 0) {
        const reply = (msg?.content ?? "").trim();
        return Response.json({ reply, scene });
      }

      convo.push({ role: "assistant", content: msg.content ?? "", tool_calls: calls });
      for (const call of calls) {
        let id: string | undefined;
        try {
          id = (JSON.parse(call.function.arguments || "{}") as { scene_id?: string }).scene_id;
        } catch {
          id = undefined;
        }
        const ok = call.function.name === "show_scene" && !!id && (SCENE_IDS as string[]).includes(id);
        if (ok) scene = id as SceneId;
        convo.push({
          role: "tool",
          tool_call_id: call.id,
          content: ok ? `Now showing "${id}".` : "Unknown scene.",
        });
      }
    }
    return Response.json({ reply: "Take a look at the diagram.", scene });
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
