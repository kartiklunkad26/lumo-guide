import Anthropic from "@anthropic-ai/sdk";
import { getVercelOidcToken } from "@vercel/oidc";
import { SCENES, SCENE_IDS, type SceneId } from "@/lib/scenes";

const SYSTEM = `You are the guide inside an interactive visual explainer called "The Key That Never Expires".
Audience: new builders who ship apps with AI but have no security background. Be plain, warm and brief: 2-4 short sentences, no jargon without a one-line explanation, no markdown headings or bullet lists.

The story: a Next.js chat app on Vercel calls Claude on Amazon Bedrock in the builder's AWS account.
- Long-lived AWS access keys (AKIA…) never expire, work for whoever holds them, and get copied everywhere (.env files, repos, Slack, CI logs). Public repos get scraped within minutes; platforms can be breached too (in April 2026 Vercel told customers to rotate environment variables after an incident). Attackers use stolen keys for "LLMjacking": running or reselling LLM access on the victim's bill, which can reach tens of thousands of dollars a day.
- The fix is OIDC federation: Vercel issues a signed identity token per deployment (team, project, environment). AWS STS verifies it against a role whose trust policy is scoped to that project/environment and returns short-lived credentials (about an hour). Nothing long-lived is stored. Setup: add Vercel's OIDC issuer as an IAM identity provider, create a scoped role, use @vercel/oidc-aws-credentials-provider, then delete the old key.
- Be honest: short-lived credentials can still be stolen, but only work briefly; scoping the role still matters. Third-party keys (Stripe, Supabase, other LLM providers) are still long-lived secrets and need care.

The viewer sees one animated diagram. Scenes:
${SCENES.map((s) => `- ${s.id}: ${s.about}`).join("\n")}

When a scene would help answer the question, call show_scene with the best match before you reply, then refer to what's on screen ("see how the meter jumps"). If no scene fits, just answer. If asked something unrelated to this topic, answer briefly and steer back.`;

const tools: Anthropic.Tool[] = [
  {
    name: "show_scene",
    description:
      "Switch the viewer's animated diagram to a scene of the story. Use it whenever a scene illustrates your answer.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        scene_id: { type: "string", enum: SCENE_IDS },
      },
      required: ["scene_id"],
      additionalProperties: false,
    },
  },
];

type ChatTurn = { role: "user" | "assistant"; content: string };

export async function POST(req: Request) {
  const { messages, currentScene } = (await req.json()) as {
    messages: ChatTurn[];
    currentScene: SceneId;
  };

  const convo: Anthropic.MessageParam[] = messages
    .filter((m) => m.content.trim())
    .slice(-20)
    .map((m) => ({ role: m.role, content: m.content }));
  if (!convo.length || convo[0].role !== "user") {
    return Response.json({ error: "Conversation must start with a user message." }, { status: 400 });
  }
  // Tell the model where the viewer is (kept in the user turn so any
  // Anthropic-compatible endpoint accepts it).
  const last = convo[convo.length - 1];
  if (last.role === "user" && typeof last.content === "string") {
    last.content = `${last.content}\n\n(Viewer is currently on scene "${currentScene}".)`;
  }

  let scene: SceneId | null = null;
  try {
    // No stored key: authenticate to Vercel AI Gateway with this deployment's
    // short-lived OIDC token, read fresh on every request.
    const client = new Anthropic({
      apiKey: await getVercelOidcToken(),
      baseURL: "https://ai-gateway.vercel.sh",
    });
    for (let turn = 0; turn < 4; turn++) {
      const response = await client.messages.create({
        model: "anthropic/claude-opus-5.5",
        max_tokens: 16000,
        output_config: { effort: "low" },
        system: SYSTEM,
        tools,
        messages: convo,
      });

      if (response.stop_reason === "refusal") {
        return Response.json({ reply: "I can't help with that one. Try asking about the story on screen.", scene });
      }

      const toolUses = response.content.filter(
        (b): b is Anthropic.ToolUseBlock => b.type === "tool_use",
      );
      if (response.stop_reason !== "tool_use" || toolUses.length === 0) {
        const reply = response.content
          .filter((b): b is Anthropic.TextBlock => b.type === "text")
          .map((b) => b.text)
          .join("\n")
          .trim();
        return Response.json({ reply, scene });
      }

      convo.push({ role: "assistant", content: response.content });
      const results: Anthropic.ToolResultBlockParam[] = toolUses.map((t) => {
        const id = (t.input as { scene_id?: string }).scene_id;
        if (t.name === "show_scene" && id && (SCENE_IDS as string[]).includes(id)) {
          scene = id as SceneId;
          return { type: "tool_result", tool_use_id: t.id, content: `Now showing "${id}".` };
        }
        return { type: "tool_result", tool_use_id: t.id, content: "Unknown scene.", is_error: true };
      });
      convo.push({ role: "user", content: results });
    }
    return Response.json({ reply: "Take a look at the diagram.", scene });
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) {
      return Response.json(
        { error: "Chat isn't configured: AI Gateway rejected the OIDC token. Locally, run `vercel env pull`." },
        { status: 500 },
      );
    }
    if (err instanceof Anthropic.RateLimitError) {
      return Response.json({ error: "Too many questions at once. Try again in a moment." }, { status: 429 });
    }
    if (err instanceof Anthropic.APIError) {
      return Response.json({ error: `Claude API error (${err.status}).` }, { status: 502 });
    }
    console.error(err);
    return Response.json(
      { error: "Chat isn't available right now." },
      { status: 500 },
    );
  }
}
