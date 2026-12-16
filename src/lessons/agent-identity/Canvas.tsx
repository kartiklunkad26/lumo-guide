"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  AgentIcon,
  Anchor,
  ConceptOverlay,
  Badge,
  C,
  Countdown,
  Flow,
  KeyIcon,
  Label,
  Node,
  Stage,
  StepsOverlay,
  Wire,
  fade,
} from "@/components/canvas/kit";

// Geometry (viewBox 1000 x 560)
const HOLDERS = [
  { id: "checkout", name: "Checkout", needs: "charges", key: "rk_live_… · checkout", scope: "charges only", agent: false },
  { id: "support", name: "Support agent", needs: "refunds", key: "rk_live_… · support", scope: "refunds only", agent: true },
  { id: "marketing", name: "Marketing agent", needs: "coupons", key: "rk_live_… · marketing", scope: "coupons only", agent: true },
  { id: "coding", name: "Coding agent", needs: "test data", key: "sk_test_… · coding", scope: "test mode only", agent: true },
];
const H = { x: 40, w: 230, h: 62 };
const rowY = (i: number) => 50 + i * 76;
const rowMid = (i: number) => rowY(i) + H.h / 2;
const KEY = { x: 455, y: 175 };
const STRIPE = { x: 720, y: 90, w: 240, h: 130 };
const STRIPE_IN: [number, number] = [STRIPE.x, STRIPE.y + STRIPE.h / 2];
const TEST = { x: 720, y: 240, w: 240, h: 52 };
const GATEWAY = { x: 720, y: 400, w: 240, h: 70 };
const LOG = { x: 300, y: 372, w: 660, h: 168 };
const OWN_KEY_X = H.x + H.w + 36;
const HOLDER_ANCHOR: Record<string, string> = {
  checkout: "checkout-node",
  support: "support-agent-node",
  marketing: "marketing-agent-node",
  coding: "coding-agent-node",
};

const SHARED_LOG: [string, boolean][] = [
  ["01:02  sk_live_…4f2a   POST /v1/payment_intents   $42.00", false],
  ["01:40  sk_live_…4f2a   POST /v1/refunds           $18.00", false],
  ["02:16  sk_live_…4f2a   POST /v1/coupons   100% off  ×40", true],
  ["02:31  sk_live_…4f2a   POST /v1/payment_intents   $67.50", false],
];
const NAMED_LOG: [string, boolean][] = [
  ["01:02  rk_checkout     POST /v1/payment_intents   $42.00", false],
  ["01:40  rk_support      POST /v1/refunds           $18.00", false],
  ["02:16  rk_marketing    POST /v1/coupons   100% off  ×40", true],
  ["02:31  rk_checkout     POST /v1/payment_intents   $67.50", false],
];

export function Canvas({ scene: s }: { scene: string }) {
  const shared = ["one-key-four-places", "who-did-that", "roll-the-key", "every-copy-everything"].includes(s);
  const own = ["own-keys", "see-and-stop", "no-key-at-all"].includes(s);
  const rolled = s === "roll-the-key";
  const overpowered = s === "every-copy-everything";
  const showLog = s === "who-did-that" || s === "see-and-stop";

  const overlay =
    s === "cold-open" ? (
      <ConceptOverlay
        anchor="concept-card"
        key="concept"
        term="Agent identity"
        definition="Agent identity means each agent proves who it is with a credential of its own, so you can see what it did and stop just that agent."
        tag="OWASP NHI9:2025 · NHI Reuse"
        example={{
          meta: "Stripe · overnight",
          title: "40 coupons created: 100% off",
          body: "Created with secret key sk_live_…4f2a",
          foot: "That key is in four places.",
        }}
      />
    ) : s === "how-to" ? (
      <StepsOverlay
        key="steps"
        steps={[
          ["Give every agent its own credential", "Checkout, each agent and each automation get a separate, named key."],
          ["Restrict each key to its job", "Refunds for support, coupons for marketing; enforce limits like refund size in your code."],
          ["Keep live keys away from coding agents", "Test-mode keys only where the coding agent works."],
          ["Prefer platform identity where supported", "Short-lived, platform-issued credentials leave nothing to copy. Watch each key's activity."],
        ]}
      />
    ) : null;

  const holderState = (id: string) => {
    if (rolled) return { tone: C.danger, sub: id === "checkout" ? "down: customers can't pay" : "stopped" };
    if (s === "see-and-stop") return id === "marketing" ? { tone: C.danger, sub: "key revoked" } : { tone: C.safe, sub: "still running" };
    if (overpowered) return { tone: C.brass, sub: `needs ${HOLDERS.find((h) => h.id === id)!.needs} · gets all` };
    return { tone: undefined, sub: shared ? "uses sk_live_…4f2a" : `needs: ${HOLDERS.find((h) => h.id === id)!.needs}` };
  };

  return (
    <Stage label={`Diagram for scene: ${s}`} dim={overlay !== null} overlay={overlay}>
      {/* Holders */}
      {HOLDERS.map((h, i) => {
        const st = holderState(h.id);
        return (
          <g key={h.id}>
            <Node x={H.x} y={rowY(i)} w={H.w} h={H.h} tone={st.tone}>
              {h.agent ? (
                <AgentIcon x={H.x + 34} y={rowY(i) + 36} scale={0.7} color={rolled ? C.faint : C.violet} />
              ) : (
                <g>
                  <rect x={H.x + 20} y={rowY(i) + 20} width={30} height={22} rx={4} fill="none" stroke={rolled ? C.faint : C.blue} strokeWidth={2} />
                  <rect x={H.x + 20} y={rowY(i) + 26} width={30} height={4} fill={rolled ? C.faint : C.blue} />
                </g>
              )}
              <text x={H.x + 66} y={rowY(i) + 28} fill={rolled ? C.muted : C.ink} fontSize={14} fontWeight={600}>
                {h.name}
              </text>
              <text x={H.x + 66} y={rowY(i) + 46} fill={st.tone ?? C.muted} fontSize={11}>
                {st.sub}
              </text>
            </Node>
            {shared && <Wire from={[H.x + H.w, rowMid(i)]} to={[KEY.x - 30, KEY.y]} color={rolled ? C.danger : C.faint} />}
          </g>
        );
      })}

      {/* Stripe */}
      <Node x={STRIPE.x} y={STRIPE.y} w={STRIPE.w} h={STRIPE.h} title="Stripe" sub="charges · refunds · coupons" tone={rolled ? C.danger : undefined} />
      <Anchor id="stripe-node" x={STRIPE.x} y={STRIPE.y} w={STRIPE.w} h={STRIPE.h} />
      {HOLDERS.map((h, i) => (
        <Anchor key={h.id} id={HOLDER_ANCHOR[h.id]} x={H.x} y={rowY(i)} w={H.w} h={H.h} />
      ))}

      {/* The shared key */}
      <AnimatePresence>
        {shared && (
          <motion.g key="shared" {...fade}>
            <Wire from={[KEY.x + 34, KEY.y]} to={STRIPE_IN} color={rolled ? C.danger : overpowered ? C.brass : C.faint} />
            <KeyIcon x={KEY.x} y={KEY.y} scale={1.2} color={rolled ? C.danger : C.brass} />
            <Anchor id="shared-key" x={KEY.x - 90} y={KEY.y - 23} w={190} h={64} />
            <text x={KEY.x + 4} y={KEY.y + 36} textAnchor="middle" fill={rolled ? C.danger : C.brass} fontSize={13}>
              {rolled ? "sk_live_…4f2a rolled" : "one live key sk_live_…4f2a"}
            </text>
            {rolled && (
              <Label x={KEY.x + 4} y={KEY.y + 56} color={C.danger} weight={600} delay={0.6}>
                ✕ all four stop at once
              </Label>
            )}
            {overpowered && (
              <Label x={KEY.x + 60} y={KEY.y + 56} color={C.brass} delay={0.6}>
                full access: charges · refunds · coupons · customers
              </Label>
            )}
            {overpowered && (
              <Anchor id="full-access-label" x={KEY.x + 60 - 155} y={KEY.y + 43} w={310} h={18} />
            )}
          </motion.g>
        )}
      </AnimatePresence>

      {s === "one-key-four-places" && (
        <>
          {HOLDERS.map((h, i) => (
            <Flow key={h.id} from={[H.x + H.w, rowMid(i)]} to={[KEY.x - 30, KEY.y]} count={1} duration={1.2} delay={i * 0.4} />
          ))}
          <Flow from={[KEY.x + 34, KEY.y]} to={STRIPE_IN} count={3} duration={1.2} delay={0.8} />
        </>
      )}

      {/* One named key per holder */}
      <AnimatePresence>
        {own && (
          <motion.g key="own" {...fade}>
            <Node x={TEST.x} y={TEST.y} w={TEST.w} h={TEST.h} title="Stripe test mode" sub="fake payments" titleSize={14} tone={C.safe} />
            <Anchor id="test-mode-node" x={TEST.x} y={TEST.y} w={TEST.w} h={TEST.h} />
            <Anchor id="named-keys" x={OWN_KEY_X - 20} y={rowMid(0) - 18} w={200} h={rowMid(3) - rowMid(0) + 36} />
            {HOLDERS.map((h, i) => {
              const revoked = s === "see-and-stop" && h.id === "marketing";
              const color = revoked ? C.danger : h.id === "coding" ? C.safe : C.brass;
              const target: [number, number] = h.id === "coding" ? [TEST.x, TEST.y + TEST.h / 2] : STRIPE_IN;
              return (
                <motion.g key={h.id} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.25 }}>
                  <Wire from={[OWN_KEY_X + 150, rowMid(i)]} to={target} color={revoked ? C.danger : C.faint} />
                  <KeyIcon x={OWN_KEY_X} y={rowMid(i)} scale={0.6} color={color} />
                  <text x={OWN_KEY_X + 22} y={rowMid(i) - 2} fill={color} fontSize={12} fontWeight={600}>
                    {h.key}
                  </text>
                  <text x={OWN_KEY_X + 22} y={rowMid(i) + 14} fill={revoked ? C.danger : C.muted} fontSize={11}>
                    {revoked ? "revoked" : h.scope}
                  </text>
                </motion.g>
              );
            })}
          </motion.g>
        )}
      </AnimatePresence>

      {s === "own-keys" && (
        <Label x={STRIPE.x + STRIPE.w / 2} y={TEST.y + TEST.h + 34} color={C.safe} weight={600} delay={1.4}>
          one holder · one key · one job
        </Label>
      )}

      {/* Stripe's request log */}
      <AnimatePresence>
        {showLog && (
          <motion.g key={`log-${s}`} {...fade}>
            <rect x={LOG.x} y={LOG.y} width={LOG.w} height={LOG.h} rx={12} fill={C.panel} stroke={C.faint} />
            <Anchor id="request-log" x={LOG.x} y={LOG.y} w={LOG.w} h={LOG.h} />
            <Anchor id="log-coupon-line" x={LOG.x + 10} y={LOG.y + 56 + 2 * 26 - 15} w={LOG.w - 20} h={21} />
            <text x={LOG.x + 16} y={LOG.y + 24} fill={C.muted} fontSize={12}>
              Stripe request log
            </text>
            {(s === "who-did-that" ? SHARED_LOG : NAMED_LOG).map(([line, bad], i) => (
              <Label key={line} x={LOG.x + 16} y={LOG.y + 56 + i * 26} anchor="start" mono size={12.5} color={bad ? C.danger : C.ink} weight={bad ? 600 : 400} delay={0.3 + i * 0.35}>
                {line}
              </Label>
            ))}
            <Label x={LOG.x + LOG.w - 16} y={LOG.y + 24} anchor="end" color={s === "who-did-that" ? C.danger : C.safe} weight={600} delay={1.8}>
              {s === "who-did-that" ? "which one? no way to tell" : "named in every line"}
            </Label>
          </motion.g>
        )}
      </AnimatePresence>

      {/* Better still: platform identity, nothing to copy */}
      <AnimatePresence>
        {s === "no-key-at-all" && (
          <motion.g key="platform" {...fade}>
            <Node x={GATEWAY.x} y={GATEWAY.y} w={GATEWAY.w} h={GATEWAY.h} title="Cloud · AI gateway" sub="accept platform identity" tone={C.blue} />
            <Anchor id="platform-identity-node" x={GATEWAY.x} y={GATEWAY.y} w={GATEWAY.w} h={GATEWAY.h} />
            {HOLDERS.filter((h) => h.agent).map((h) => {
              const i = HOLDERS.indexOf(h);
              return (
                <motion.g key={h.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + i * 0.3 }}>
                  <Badge x={OWN_KEY_X + 190} y={rowMid(i)} color={C.blue} scale={0.75} />
                  <Flow from={[OWN_KEY_X + 206, rowMid(i)]} to={[GATEWAY.x, GATEWAY.y + GATEWAY.h / 2]} color={C.blue} count={1} duration={1.6} delay={1.4 + i * 0.3} />
                </motion.g>
              );
            })}
            <text x={GATEWAY.x + GATEWAY.w / 2} y={GATEWAY.y + GATEWAY.h + 26} textAnchor="middle" fontSize={12} fontWeight={600}>
              <tspan fill={C.muted}>support agent&apos;s pass: </tspan>
              <Countdown from={900} to={840} duration={60} delay={1.6} />
            </text>
          </motion.g>
        )}
      </AnimatePresence>
    </Stage>
  );
}
