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
  MONO,
  Node,
  Stage,
  TableOverlay,
  Wire,
  fade,
} from "@/components/canvas/kit";

// Geometry (viewBox 1000 x 560)
const LAPTOP = { x: 30, y: 96, w: 330, h: 290 };
const AGENT = { x: 50, y: 130, w: 290, h: 96 };
const ENV = { x: 50, y: 240, w: 290, h: 128 };
const envLineY = (i: number) => ENV.y + 56 + i * 24;
const RES = { x: 640, w: 320 };
const PROD = { y: 70, h: 100 };
const STRIPE = { y: 190, h: 70 };
const CLOUD = { y: 280, h: 70 };
const DEV = { x: 400, y: 430, w: 240, h: 80 };
const PANEL = { x: 380, y: 400, w: 580, h: 142 };
const ORDERS = 18204;

const ENV_PROD = ["DATABASE_URL=postgres://prod-db…", "STRIPE_SECRET_KEY=sk_live_…", "cloud login: admin"];
const ENV_DEV = ["DATABASE_URL=postgres://dev-db…", "STRIPE_SECRET_KEY=sk_test_…", "cloud login: none"];
const TERMINAL = [
  ['$ psql "$DATABASE_URL"', C.ink],
  ["orders=> SELECT count(*) FROM orders WHERE email LIKE '%test%';", C.ink],
  ["  count: 37", C.muted],
  ["orders=> DELETE FROM orders WHERE created_at < now();", C.danger],
  ["DELETE 18204", C.danger],
  ['$ git commit -am "Remove test orders"', C.ink],
] as const;

export function Canvas({ scene: s }: { scene: string }) {
  const fixed = s === "separate-worlds" || s === "ask-first";
  const credsLit = ["your-access", "the-request", "no-pause"].includes(s);
  const hit = s === "the-request" || s === "no-pause";
  const asked = ["the-request", "no-pause", "ask-first"].includes(s);
  const ordersLeft = hit ? 0 : ORDERS;
  const env = fixed ? ENV_DEV : ENV_PROD;

  const overlay =
    s === "cold-open" ? (
      <ConceptOverlay
        anchor="concept-card"
        key="concept"
        term="Least privilege"
        definition="Least privilege means giving each tool only the access its job needs."
        tag="OWASP LLM06:2025 · Excessive Agency"
        example={{
          meta: "Production database · 23:41",
          title: "orders: 0 rows (was 18,204)",
          body: "Last command came from: your laptop",
          foot: "You were working with your coding agent.",
        }}
      />
    ) : s === "how-to" ? (
      <TableOverlay
        key="table"
        head={["What it can reach", "Worst case", "Guard"]}
        rows={[
          ["Production database", "Deletes or corrupts real orders", "Agent only gets a dev database; tested backups"],
          ["Live Stripe key", "Refunds or charges real customers", "Test-mode key only"],
          ["Cloud login", "Deletes servers or backups", "No production login where the agent runs"],
          ["Shell commands", "Anything you can do", "Approval for deletes, migrations and deploys"],
        ]}
      />
    ) : null;

  return (
    <Stage label={`Diagram for scene: ${s}`} dim={overlay !== null} overlay={overlay}>
      {/* Your request */}
      <AnimatePresence>
        {asked && (
          <motion.g key="ask" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <rect x={LAPTOP.x} y={40} width={LAPTOP.w} height={36} rx={10} fill={C.ink} />
            <Anchor id="your-request" x={LAPTOP.x} y={40} w={LAPTOP.w} h={36} />
            <text x={LAPTOP.x + 16} y={63} fill={C.panel} fontSize={13} fontWeight={600}>
              You: “clean up the test orders”
            </text>
          </motion.g>
        )}
      </AnimatePresence>

      {/* Your laptop */}
      <rect x={LAPTOP.x} y={LAPTOP.y} width={LAPTOP.w} height={LAPTOP.h} rx={16} fill="none" stroke={C.faint} strokeWidth={2} />
      <rect x={LAPTOP.x - 14} y={LAPTOP.y + LAPTOP.h} width={LAPTOP.w + 28} height={10} rx={5} fill={C.panel2} />
      <text x={LAPTOP.x + LAPTOP.w - 14} y={LAPTOP.y + 22} textAnchor="end" fill={C.muted} fontSize={12}>
        your laptop
      </text>

      <Node x={AGENT.x} y={AGENT.y} w={AGENT.w} h={AGENT.h} tone={hit ? C.danger : undefined}>
        <AgentIcon x={AGENT.x + 40} y={AGENT.y + 54} />
        <text x={AGENT.x + 76} y={AGENT.y + 42} fill={C.ink} fontSize={16} fontWeight={600}>
          Coding agent
        </text>
        <text x={AGENT.x + 76} y={AGENT.y + 62} fill={C.muted} fontSize={12}>
          edits files · runs commands
        </text>
      </Node>
      <Anchor id="coding-agent-node" x={AGENT.x} y={AGENT.y} w={AGENT.w} h={AGENT.h} />
      <Anchor id="env-and-logins" x={ENV.x} y={ENV.y} w={ENV.w} h={ENV.h} />

      {/* .env */}
      <Node x={ENV.x} y={ENV.y} w={ENV.w} h={ENV.h} tone={fixed ? C.safe : credsLit ? C.brass : undefined}>
        <text x={ENV.x + 16} y={ENV.y + 26} fill={C.muted} fontSize={12} fontFamily={MONO}>
          .env and logins
        </text>
        {env.map((line, i) => (
          <text
            key={line}
            x={ENV.x + 16}
            y={envLineY(i)}
            fill={fixed ? C.safe : hit && i === 0 ? C.danger : credsLit ? C.brass : C.ink}
            fontSize={12}
            fontFamily={MONO}
          >
            {line}
          </text>
        ))}
      </Node>

      {/* What those credentials reach */}
      <motion.g initial={false} animate={{ opacity: fixed ? 0.35 : 1 }} transition={{ duration: 0.5 }}>
        <Wire from={[ENV.x + ENV.w, envLineY(0) - 4]} to={[RES.x, PROD.y + PROD.h / 2]} color={fixed ? C.faint : hit ? C.danger : credsLit ? C.brass : C.faint} />
        <Wire from={[ENV.x + ENV.w, envLineY(1) - 4]} to={[RES.x, STRIPE.y + STRIPE.h / 2]} color={credsLit ? C.brass : C.faint} />
        <Wire from={[ENV.x + ENV.w, envLineY(2) - 4]} to={[RES.x, CLOUD.y + CLOUD.h / 2]} color={credsLit ? C.brass : C.faint} />
        <Node x={RES.x} y={PROD.y} w={RES.w} h={PROD.h} tone={hit ? C.danger : undefined}>
          <text x={RES.x + 18} y={PROD.y + 36} fill={C.ink} fontSize={15} fontWeight={600}>
            Production database
          </text>
          <text x={RES.x + 18} y={PROD.y + 70} fontSize={14} fontFamily={MONO}>
            <tspan fill={C.muted}>orders: </tspan>
            <Count value={ordersLeft} delay={s === "the-request" ? 2.6 : 0} />
            <tspan fill={C.muted}> rows</tspan>
          </text>
        </Node>
        <Node x={RES.x} y={STRIPE.y} w={RES.w} h={STRIPE.h} title="Stripe (live)" sub="real customers' payments" align="left" />
        <Node x={RES.x} y={CLOUD.y} w={RES.w} h={CLOUD.h} title="Cloud account" sub="servers, storage, backups" align="left" />
        <Anchor id="production-database" x={RES.x} y={PROD.y} w={RES.w} h={PROD.h} />
        <Anchor id="prod-orders-count" x={RES.x + 12} y={PROD.y + 54} w={200} h={22} />
        <Anchor id="stripe-live" x={RES.x} y={STRIPE.y} w={RES.w} h={STRIPE.h} />
        <Anchor id="cloud-account" x={RES.x} y={CLOUD.y} w={RES.w} h={CLOUD.h} />
      </motion.g>

      {/* The request goes straight to production */}
      {s === "the-request" && (
        <>
          <Flow from={[AGENT.x + AGENT.w / 2, AGENT.y + AGENT.h]} to={[AGENT.x + AGENT.w / 2, ENV.y]} color={C.danger} count={1} duration={0.6} delay={0.8} repeat={false} />
          <Flow from={[ENV.x + ENV.w, envLineY(0) - 4]} to={[RES.x, PROD.y + PROD.h / 2]} color={C.danger} count={3} duration={0.9} delay={1.6} />
          <Label x={(ENV.x + ENV.w + RES.x) / 2} y={PROD.y + 20} color={C.danger} weight={600} delay={1.8}>
            the only database it knows
          </Label>
        </>
      )}

      {/* Terminal scrolls past */}
      <AnimatePresence>
        {s === "no-pause" && (
          <motion.g key="terminal" {...fade}>
            <Anchor id="terminal-delete-line" x={PANEL.x + 12} y={PANEL.y + 44 + 4 * 17 - 13} w={100} h={17} />
            <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} rx={12} fill={C.panel} stroke={C.faint} />
            <text x={PANEL.x + 16} y={PANEL.y + 22} fill={C.muted} fontSize={12}>
              Terminal · 23:41
            </text>
            {TERMINAL.map(([line, color], i) => (
              <Label key={line} x={PANEL.x + 16} y={PANEL.y + 44 + i * 17} anchor="start" mono size={11.5} color={color} delay={0.3 + i * 0.35}>
                {line}
              </Label>
            ))}
          </motion.g>
        )}
      </AnimatePresence>

      {/* The fix: a development world */}
      <AnimatePresence>
        {fixed && (
          <motion.g key="dev" {...fade}>
            <Wire from={[ENV.x + ENV.w / 2, ENV.y + ENV.h]} to={[DEV.x, DEV.y + DEV.h / 2]} color={C.safe} />
            <Node x={DEV.x} y={DEV.y} w={DEV.w} h={DEV.h} title="Dev database" sub="fake orders · safe to break" tone={C.safe} />
            <Anchor id="dev-database" x={DEV.x} y={DEV.y} w={DEV.w} h={DEV.h} />
            <Label x={RES.x + RES.w / 2} y={CLOUD.y + CLOUD.h + 26} color={C.safe} weight={600} delay={0.6}>
              production: out of the agent&apos;s reach
            </Label>
          </motion.g>
        )}
      </AnimatePresence>

      {/* The fix: ask before risky commands */}
      <AnimatePresence>
        {s === "ask-first" && (
          <motion.g key="approval" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ delay: 1, duration: 0.5 }}>
            <rect x={680} y={PANEL.y} width={280} height={PANEL.h} rx={12} fill={C.panel} stroke={C.safe} strokeOpacity={0.6} />
            <Anchor id="approval-card" x={680} y={PANEL.y} w={280} h={PANEL.h} />
            <text x={696} y={PANEL.y + 24} fill={C.muted} fontSize={12}>
              Coding agent wants to run:
            </text>
            <text x={696} y={PANEL.y + 48} fill={C.ink} fontSize={11.5} fontFamily={MONO}>
              DELETE FROM orders WHERE …
            </text>
            <text x={696} y={PANEL.y + 70} fill={C.muted} fontSize={11}>
              changes data · needs your approval
            </text>
            <rect x={696} y={PANEL.y + 86} width={110} height={30} rx={7} fill={C.panel2} />
            <text x={751} y={PANEL.y + 106} textAnchor="middle" fill={C.muted} fontSize={12}>
              Allow once
            </text>
            <motion.rect x={816} y={PANEL.y + 86} width={128} height={30} rx={7} fill={C.panel2} strokeWidth={2} initial={{ stroke: C.faint }} animate={{ stroke: C.danger }} transition={{ delay: 2.4 }} />
            <text x={880} y={PANEL.y + 106} textAnchor="middle" fill={C.ink} fontSize={12} fontWeight={600}>
              Deny
            </text>
          </motion.g>
        )}
      </AnimatePresence>
    </Stage>
  );
}

/** Row count that animates toward `value`; red once most rows are gone. */
function Count({ value, delay }: { value: number; delay: number }) {
  const [n, setN] = useState(value);
  useEffect(() => {
    const c = animate(n, value, { duration: value < n ? 1.2 : 0.6, delay, ease: "easeIn", onUpdate: setN });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, delay]);
  return <tspan fill={n < ORDERS / 2 ? C.danger : C.safe}>{Math.round(n).toLocaleString("en-US")}</tspan>;
}
