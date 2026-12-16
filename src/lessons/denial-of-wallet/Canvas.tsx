"use client";

import { AnimatePresence, animate, motion } from "motion/react";
import { useEffect, useState } from "react";
import {
  AgentIcon,
  Anchor,
  ConceptOverlay,
  C,
  Flow,
  Label,
  Meter,
  MONO,
  Node,
  Person,
  Stage,
  StepsOverlay,
  Wire,
  fade,
} from "@/components/canvas/kit";

// Geometry (viewBox 1000 x 560)
const CHAT = { x: 260, y: 120, w: 160, h: 70 };
const MCP = { x: 260, y: 400, w: 160, h: 70 };
const AGENT = { x: 490, y: 230, w: 170, h: 120 };
const MODEL = { x: 750, y: 240, w: 210, h: 100 };
const MID_Y = AGENT.y + AGENT.h / 2;
const VISITORS = [110, 190];
const ASSISTANTS = [392, 462];
const BOTS = [0, 1, 2, 3, 4];
const botX = (i: number) => 24 + i * 40;
const BOTS_Y = 262;
const BOTS_OUT: [number, number] = [222, BOTS_Y + 15];
const CHAT_IN: [number, number] = [CHAT.x, CHAT.y + CHAT.h / 2];
const MCP_IN: [number, number] = [MCP.x, MCP.y + MCP.h / 2];
const CHAT_OUT: [number, number] = [CHAT.x + CHAT.w, CHAT.y + CHAT.h / 2];
const MCP_OUT: [number, number] = [MCP.x + MCP.w, MCP.y + MCP.h / 2];
const AGENT_IN_TOP: [number, number] = [AGENT.x, MID_Y - 20];
const AGENT_IN_BOTTOM: [number, number] = [AGENT.x, MID_Y + 20];
const AGENT_OUT: [number, number] = [AGENT.x + AGENT.w, MID_Y];
const MODEL_IN: [number, number] = [MODEL.x, MID_Y];

const BILL: Record<string, number> = {
  "cold-open": 8420,
  "two-doors": 40,
  "every-call-costs": 40,
  scripts: 8420,
  "runaway-loop": 640,
  layers: 52,
  "behind-the-scenes": 52,
};

export function Canvas({ scene: s }: { scene: string }) {
  const flood = s === "scripts";
  const loop = s === "runaway-loop";
  const layers = s === "layers";
  const showBots = flood || layers;
  const normal = s === "two-doors" || s === "every-call-costs" || layers;

  const overlay =
    s === "cold-open" ? (
      <ConceptOverlay
        anchor="concept-card"
        key="concept"
        term="Denial of wallet"
        definition="Denial of wallet means hurting you through your bill instead of breaking in."
        tag="OWASP LLM10:2025 · Unbounded Consumption"
        example={{
          meta: "AI provider · weekly usage",
          title: "This week: $8,420",
          body: "Usual: about $40 a week.",
          foot: "No security alerts. No leaked keys.",
        }}
      />
    ) : s === "behind-the-scenes" ? (
      <StepsOverlay
        key="steps"
        steps={[
          ["A bot check on the chat", "Vercel BotID: scripts get “Access denied” before any model call."],
          ["A rate limit per visitor", "A firewall rule allows 10 chat requests per minute from each IP address."],
          ["Capped answers", "Replies are capped at 600 tokens."],
          ["A monthly budget and a daily cap", "The AI gateway stops at $25 a month or $1 a day instead of letting the bill grow."],
        ]}
      />
    ) : null;

  return (
    <Stage label={`Diagram for scene: ${s}`} dim={overlay !== null} overlay={overlay}>
      {/* Wires */}
      {VISITORS.map((y) => (
        <Wire key={y} from={[132, y]} to={CHAT_IN} />
      ))}
      {ASSISTANTS.map((y) => (
        <Wire key={y} from={[124, y - 6]} to={MCP_IN} />
      ))}
      <Wire from={CHAT_OUT} to={AGENT_IN_TOP} color={flood ? C.danger : C.faint} />
      <Wire from={MCP_OUT} to={AGENT_IN_BOTTOM} color={flood ? C.danger : C.faint} />
      <Wire from={AGENT_OUT} to={MODEL_IN} color={flood || loop ? C.danger : C.faint} />

      {/* Who's calling */}
      {VISITORS.map((y, i) => (
        <Person key={y} x={104} y={y} color={C.blue} label={i === 1 ? "visitors" : undefined} />
      ))}
      {ASSISTANTS.map((y) => (
        <AgentIcon key={y} x={100} y={y} color={C.blue} scale={0.85} />
      ))}
      <text x={100} y={500} textAnchor="middle" fill={C.blue} fontSize={12}>
        customers&apos; AI assistants
      </text>
      <Anchor id="callers" x={64} y={70} w={90} h={440} />

      {/* The two doors */}
      <Node
        x={CHAT.x}
        y={CHAT.y}
        w={CHAT.w}
        h={CHAT.h}
        title="Support chat"
        sub={layers ? "bot check · rate limit" : "on your site"}
        titleSize={14}
        tone={flood ? C.danger : layers ? C.safe : undefined}
      />
      <Node
        x={MCP.x}
        y={MCP.y}
        w={MCP.w}
        h={MCP.h}
        title="MCP server"
        sub={layers ? "sign-in · per-client limit" : "for AI assistants"}
        titleSize={14}
        tone={flood ? C.danger : layers ? C.safe : undefined}
      />
      <Anchor id="support-chat-node" x={CHAT.x} y={CHAT.y} w={CHAT.w} h={CHAT.h} />
      <Anchor id="mcp-server-node" x={MCP.x} y={MCP.y} w={MCP.w} h={MCP.h} />
      <Anchor id="doors" x={CHAT.x} y={CHAT.y} w={CHAT.w} h={MCP.y + MCP.h - CHAT.y} />

      {/* Agent */}
      <Node x={AGENT.x} y={AGENT.y} w={AGENT.w} h={AGENT.h} tone={loop ? C.danger : layers ? C.safe : undefined}>
        <AgentIcon x={AGENT.x + AGENT.w / 2} y={AGENT.y + 50} />
        <text x={AGENT.x + AGENT.w / 2} y={AGENT.y + 88} textAnchor="middle" fill={C.ink} fontSize={15} fontWeight={600}>
          Support agent
        </text>
        <text x={AGENT.x + AGENT.w / 2} y={AGENT.y + 106} textAnchor="middle" fill={C.muted} fontSize={12}>
          {layers ? "max 8 steps per task" : "your store"}
        </text>
      </Node>
      <Anchor id="agent-node" x={AGENT.x} y={AGENT.y} w={AGENT.w} h={AGENT.h} />

      {/* Model */}
      <Node
        x={MODEL.x}
        y={MODEL.y}
        w={MODEL.w}
        h={MODEL.h}
        title="AI model"
        sub={layers ? "budget: $25 a month" : "billed per token"}
        tone={flood ? C.danger : layers ? C.safe : undefined}
      />

      <Meter x={750} y={30} label="AI bill this week" value={BILL[s] ?? 40} unit="/week" dangerAbove={100} />
      <Anchor id="model-node" x={MODEL.x} y={MODEL.y} w={MODEL.w} h={MODEL.h} />
      <Anchor id="bill-meter" x={750} y={30} w={210} h={74} />

      {/* Normal traffic through both doors */}
      {normal && (
        <>
          {VISITORS.map((y, i) => (
            <Flow key={y} from={[132, y]} to={CHAT_IN} count={1} duration={1.3} delay={i * 0.6} />
          ))}
          {ASSISTANTS.map((y, i) => (
            <Flow key={y} from={[124, y - 6]} to={MCP_IN} count={1} duration={1.3} delay={0.3 + i * 0.6} />
          ))}
          <Flow from={CHAT_OUT} to={AGENT_IN_TOP} count={1} duration={1} delay={0.9} />
          <Flow from={MCP_OUT} to={AGENT_IN_BOTTOM} count={1} duration={1} delay={1.2} />
        </>
      )}
      {(s === "two-doors" || layers) && <Flow from={AGENT_OUT} to={MODEL_IN} count={2} duration={1.1} delay={1.4} />}

      {/* One question, many calls */}
      {s === "every-call-costs" && (
        <>
          <Flow from={AGENT_OUT} to={MODEL_IN} color={C.brass} count={5} duration={1.6} delay={1} />
          <Label x={(AGENT_OUT[0] + MODEL_IN[0]) / 2} y={AGENT.y - 18} color={C.brass} weight={600} delay={1.2}>
            1 question → 5 model calls
          </Label>
          <Anchor id="calls-per-question" x={(AGENT_OUT[0] + MODEL_IN[0]) / 2 - 85} y={AGENT.y - 32} w={170} h={20} />
          <Label x={MODEL.x + MODEL.w / 2} y={MODEL.y + MODEL.h + 24} delay={1.8}>
            each call: a fraction of a cent
          </Label>
        </>
      )}

      {/* Scripts */}
      <AnimatePresence>
        {showBots && (
          <motion.g key="bots" {...fade}>
            <Anchor id="scripts" x={botX(0)} y={BOTS_Y} w={botX(4) + 34 - botX(0)} h={30} />
            {BOTS.map((i) => (
              <g key={i}>
                <rect x={botX(i)} y={BOTS_Y} width={34} height={30} rx={6} fill={C.panel2} stroke={C.danger} strokeWidth={1.5} />
                <text x={botX(i) + 17} y={BOTS_Y + 20} textAnchor="middle" fill={C.danger} fontSize={11} fontFamily={MONO}>
                  {"</>"}
                </text>
              </g>
            ))}
            <text x={24} y={BOTS_Y + 50} fill={C.danger} fontSize={12}>
              scripts
            </text>
            <Wire from={BOTS_OUT} to={[CHAT.x + 20, CHAT.y + CHAT.h]} color={C.danger} />
            <Wire from={BOTS_OUT} to={[MCP.x + 20, MCP.y]} color={C.danger} />
          </motion.g>
        )}
      </AnimatePresence>

      {flood && (
        <>
          <Flow from={BOTS_OUT} to={[CHAT.x + 20, CHAT.y + CHAT.h]} color={C.danger} count={6} duration={0.8} delay={0.4} r={4} />
          <Flow from={BOTS_OUT} to={[MCP.x + 20, MCP.y]} color={C.danger} count={6} duration={0.8} delay={0.6} r={4} />
          <Flow from={CHAT_OUT} to={AGENT_IN_TOP} color={C.danger} count={6} duration={0.7} delay={0.9} r={4} />
          <Flow from={MCP_OUT} to={AGENT_IN_BOTTOM} color={C.danger} count={6} duration={0.7} delay={1.1} r={4} />
          <Flow from={AGENT_OUT} to={MODEL_IN} color={C.danger} count={10} duration={0.7} delay={1.4} r={4} />
          <Label x={MODEL.x + MODEL.w / 2} y={MODEL.y + MODEL.h + 26} color={C.danger} weight={600} delay={1.2}>
            thousands of requests an hour, all answered
          </Label>
        </>
      )}

      {/* Runaway loop */}
      {loop && (
        <>
          <Flow from={[132, VISITORS[0]]} to={CHAT_IN} count={1} duration={1.2} repeat={false} />
          <ellipse cx={AGENT.x + AGENT.w / 2} cy={MID_Y} rx={AGENT.w / 2 + 30} ry={AGENT.h / 2 + 26} fill="none" stroke={C.danger} strokeDasharray="5 7" strokeWidth={2} />
          <motion.circle
            r={6}
            fill={C.danger}
            animate={{
              cx: [AGENT.x + AGENT.w / 2, AGENT.x + AGENT.w + 30, AGENT.x + AGENT.w / 2, AGENT.x - 30, AGENT.x + AGENT.w / 2],
              cy: [MID_Y - AGENT.h / 2 - 26, MID_Y, MID_Y + AGENT.h / 2 + 26, MID_Y, MID_Y - AGENT.h / 2 - 26],
            }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }}
          />
          <Flow from={AGENT_OUT} to={MODEL_IN} color={C.danger} count={4} duration={1} delay={0.6} r={4} />
          <text x={AGENT.x + AGENT.w / 2} y={AGENT.y + AGENT.h + 62} textAnchor="middle" fontSize={13} fontWeight={600}>
            <tspan fill={C.muted}>model calls for one question: </tspan>
            <Counter to={48} />
          </text>
          <Anchor id="loop-counter" x={AGENT.x + AGENT.w / 2 - 135} y={AGENT.y + AGENT.h + 48} w={270} h={20} />
          <Label x={AGENT.x + AGENT.w / 2} y={AGENT.y + AGENT.h + 84} color={C.danger} delay={2}>
            nothing tells it to stop
          </Label>
        </>
      )}

      {/* A lock for each door */}
      {layers && (
        <>
          <Flow from={BOTS_OUT} to={[CHAT.x + 20, CHAT.y + CHAT.h]} color={C.danger} count={3} duration={0.9} delay={0.3} r={4} />
          <Flow from={BOTS_OUT} to={[MCP.x + 20, MCP.y]} color={C.danger} count={3} duration={0.9} delay={0.5} r={4} />
          <Label x={CHAT.x + CHAT.w / 2 + 20} y={CHAT.y + CHAT.h + 22} color={C.safe} weight={600} delay={1}>
            ✕ no bot pass
          </Label>
          <Label x={MCP.x + MCP.w / 2 + 20} y={MCP.y - 12} color={C.safe} weight={600} delay={1.2}>
            ✕ not signed in
          </Label>
          <Label x={CHAT.x + CHAT.w / 2} y={CHAT.y - 14} color={C.safe} weight={600} delay={0.5}>
            browser door: bot check + rate limit
          </Label>
          <Label x={MCP.x + MCP.w / 2} y={MCP.y + MCP.h + 22} color={C.safe} weight={600} delay={0.8}>
            software door: OAuth sign-in + limits
          </Label>
          <Anchor id="mcp-door-lock" x={MCP.x + MCP.w / 2 - 115} y={MCP.y + MCP.h + 9} w={230} h={18} />
          <Label x={AGENT.x + AGENT.w / 2} y={AGENT.y - 14} color={C.safe} weight={600} delay={1.1}>
            step limit
          </Label>
          <Label x={MODEL.x + MODEL.w / 2} y={MODEL.y - 14} color={C.safe} weight={600} delay={1.4}>
            spend budget
          </Label>
        </>
      )}
    </Stage>
  );
}

function Counter({ to }: { to: number }) {
  const [n, setN] = useState(1);
  useEffect(() => {
    const c = animate(1, to, { duration: 5, delay: 0.6, ease: "easeIn", onUpdate: setN });
    return () => c.stop();
  }, [to]);
  return <tspan fill={C.danger}>{Math.round(n)}</tspan>;
}
