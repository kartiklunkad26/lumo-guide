"use client";

import { AnimatePresence, animate, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Anchor, Badge, C, ConceptOverlay, Countdown, KeyIcon, fade, overlayMotion } from "@/components/canvas/kit";

// Geometry (viewBox 1000 x 560)
const APP = { x: 60, y: 140, w: 240, h: 150 };
const ENV = { x: 60, y: 305, w: 240, h: 62 };
const AWS = { x: 680, y: 140, w: 270, h: 230 };
const BEDROCK = { x: 715, y: 190, w: 200, h: 64 };
const STS = { x: 715, y: 280, w: 200, h: 56 };
const LINE_Y = 222;
const LINE_X1 = APP.x + APP.w;
const LINE_X2 = BEDROCK.x;
const ATTACKER = { x: 850, y: 470 };
const COPIES = [
  "Your laptop .env",
  "GitHub repo",
  "Slack DM",
  "CI logs",
  "Old staging app",
];
const copyPos = (i: number) => ({ x: 40 + i * 122, y: 430 });

export function Canvas({ scene }: { scene: string }) {
  const s = scene;
  const keyEra = ["the-key", "copies", "the-leak", "llmjacking"].includes(s);
  const oidcEra = ["prove-who-you-are", "replay-the-leak"].includes(s);
  const overlay = ["cold-open", "side-by-side", "how-to"].includes(s);
  const showCopies = ["copies", "the-leak", "llmjacking"].includes(s);
  const showAttacker = ["the-leak", "llmjacking", "replay-the-leak"].includes(s);

  const bill =
    s === "cold-open" ? 46080 : s === "llmjacking" ? 46000 : 3;

  return (
    <div className="relative grid w-full grid-cols-1 before:col-start-1 before:row-start-1 before:aspect-[1000/560] before:w-full before:self-start rounded-2xl bg-[#e6efe7] ring-1 ring-(--lumo-faint) overflow-hidden">
      <motion.svg
        viewBox="0 0 1000 560"
        className="absolute inset-0 h-full w-full"
        animate={{ opacity: overlay ? 0.18 : 1, filter: overlay ? "blur(2px)" : "blur(0px)" }}
        transition={{ duration: 0.6 }}
        role="img"
        aria-label={`Diagram for scene: ${scene}`}
      >
        {/* Connection line */}
        <line
          x1={LINE_X1}
          y1={LINE_Y}
          x2={LINE_X2}
          y2={LINE_Y}
          stroke={C.faint}
          strokeWidth={2}
          strokeDasharray="6 6"
        />

        {/* Legit requests: app -> Bedrock */}
        {!overlay &&
          [0, 0.55, 1.1].map((d) => (
            <motion.circle
              key={`req-${d}`}
              r={5}
              cy={LINE_Y}
              fill={C.blue}
              initial={{ cx: LINE_X1, opacity: 0 }}
              animate={{ cx: [LINE_X1, LINE_X2], opacity: [0, 1, 1, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: d, ease: "linear" }}
            />
          ))}

        <AppTile />
        <AwsCloud showSts={oidcEra} />
        <BillMeter value={bill} />
        <Anchor id="support-app" x={APP.x} y={APP.y} w={APP.w} h={APP.h} />
        <Anchor id="request-line" x={LINE_X1} y={LINE_Y - 10} w={LINE_X2 - LINE_X1} h={20} />
        <Anchor id="aws-account" x={AWS.x} y={AWS.y} w={AWS.w} h={AWS.h} />
        <Anchor id="bedrock" x={BEDROCK.x} y={BEDROCK.y} w={BEDROCK.w} h={BEDROCK.h} />
        <Anchor id="aws-bill" x={740} y={36} w={210} h={74} />

        {/* Env vars panel with the key */}
        <AnimatePresence>
          {keyEra && (
            <motion.g key="env" {...fade}>
              <rect x={ENV.x} y={ENV.y} width={ENV.w} height={ENV.h} rx={10} fill={C.panel2} stroke={s === "the-leak" ? C.danger : C.faint} />
              <Anchor id="env-access-key" x={ENV.x} y={ENV.y} w={ENV.w} h={ENV.h} />
              <text x={ENV.x + 14} y={ENV.y + 22} fill={C.muted} fontSize={12}>
                Environment variables
              </text>
              <KeyIcon x={ENV.x + 24} y={ENV.y + 42} scale={0.55} />
              <text x={ENV.x + 44} y={ENV.y + 47} fill={C.ink} fontSize={13} fontFamily="var(--font-geist-mono)">
                AWS_ACCESS_KEY_ID=AKIA…7Q2X
              </text>
              {s === "the-leak" && (
                <motion.text
                  x={ENV.x + ENV.w - 10}
                  y={ENV.y + 22}
                  textAnchor="end"
                  fill={C.danger}
                  fontSize={12}
                  fontWeight={600}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: [0, 1, 0.4, 1] }}
                  transition={{ delay: 3.2, duration: 1.2 }}
                >
                  platform breach
                </motion.text>
              )}
            </motion.g>
          )}
        </AnimatePresence>

        {/* The brass key riding the connection */}
        <AnimatePresence>
          {keyEra && (
            <motion.g
              key="ride-key"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ duration: 0.6 }}
            >
              <KeyIcon x={490} y={LINE_Y - 26} scale={1.1} />
              <text x={490} y={LINE_Y + 30} textAnchor="middle" fill={C.brass} fontSize={13}>
                access key · never expires
              </text>
            </motion.g>
          )}
        </AnimatePresence>

        {/* Copies of the key */}
        {showCopies && <Anchor id="key-copies" x={copyPos(0).x} y={copyPos(0).y} w={copyPos(4).x + 110 - copyPos(0).x} h={58} />}
        {showCopies && <Anchor id="copy-github-repo" x={copyPos(1).x} y={copyPos(1).y} w={110} h={58} />}
        <AnimatePresence>
          {showCopies &&
            COPIES.map((label, i) => {
              const p = copyPos(i);
              const leaked = i === 1 && (s === "the-leak" || s === "llmjacking");
              return (
                <motion.g
                  key={label}
                  initial={{ opacity: 0, x: ENV.x + 80 - p.x, y: ENV.y - p.y }}
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.7, delay: s === "copies" ? 0.3 + i * 0.35 : 0 }}
                >
                  <rect
                    x={p.x}
                    y={p.y}
                    width={110}
                    height={58}
                    rx={10}
                    fill={C.panel2}
                    stroke={leaked ? C.danger : C.faint}
                    strokeWidth={leaked ? 2 : 1}
                  />
                  <KeyIcon x={p.x + 55} y={p.y + 20} scale={0.6} />
                  <text x={p.x + 55} y={p.y + 47} textAnchor="middle" fill={C.muted} fontSize={11}>
                    {label}
                  </text>
                </motion.g>
              );
            })}
        </AnimatePresence>

        {/* Leak: a key flies from GitHub, then another from the env panel */}
        {s === "the-leak" && (
          <>
            <motion.g
              initial={{ x: copyPos(1).x + 55, y: copyPos(1).y + 20, opacity: 0 }}
              animate={{ x: ATTACKER.x - 30, y: ATTACKER.y - 40, opacity: [0, 1, 1] }}
              transition={{ delay: 0.8, duration: 1.6, ease: "easeInOut" }}
            >
              <KeyIcon x={0} y={0} scale={0.7} color={C.danger} />
            </motion.g>
            <motion.text
              x={copyPos(1).x + 55}
              y={copyPos(1).y - 10}
              textAnchor="middle"
              fill={C.danger}
              fontSize={12}
              fontWeight={600}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              public repo · found in minutes
            </motion.text>
            <motion.g
              initial={{ x: ENV.x + 24, y: ENV.y + 42, opacity: 0 }}
              animate={{ x: ATTACKER.x - 10, y: ATTACKER.y - 52, opacity: [0, 1, 1] }}
              transition={{ delay: 3.6, duration: 1.8, ease: "easeInOut" }}
            >
              <KeyIcon x={0} y={0} scale={0.7} color={C.danger} />
            </motion.g>
          </>
        )}

        {/* Attacker */}
        <AnimatePresence>
          {showAttacker && (
            <motion.g key="attacker" {...fade}>
              <Attacker />
              <Anchor id="attacker" x={ATTACKER.x - 60} y={ATTACKER.y - 36} w={120} h={84} />
            </motion.g>
          )}
        </AnimatePresence>

        {/* LLMjacking: flood of requests from attacker into Bedrock */}
        {s === "llmjacking" && (
          <>
            <KeyIcon x={ATTACKER.x - 34} y={ATTACKER.y - 44} scale={0.7} color={C.danger} />
            {Array.from({ length: 9 }).map((_, i) => (
              <motion.circle
                key={`atk-${i}`}
                r={5}
                fill={C.danger}
                initial={{ cx: ATTACKER.x, cy: ATTACKER.y - 40, opacity: 0 }}
                animate={{
                  cx: [ATTACKER.x, BEDROCK.x + BEDROCK.w / 2],
                  cy: [ATTACKER.y - 40, BEDROCK.y + BEDROCK.h],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{ duration: 0.9, repeat: Infinity, delay: 0.6 + i * 0.12, ease: "linear" }}
              />
            ))}
            <motion.text
              x={BEDROCK.x + BEDROCK.w / 2}
              y={BEDROCK.y + BEDROCK.h + 16}
              textAnchor="middle"
              fill={C.danger}
              fontSize={12}
              fontWeight={600}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              ✓ key is valid, access granted
            </motion.text>
            <Anchor id="bedrock-access-granted" x={BEDROCK.x + BEDROCK.w / 2 - 100} y={BEDROCK.y + BEDROCK.h + 4} w={200} h={16} />
          </>
        )}

        {/* OIDC flow */}
        {oidcEra && <OidcFlow replay={s === "replay-the-leak"} />}
      </motion.svg>

      {/* HTML overlays */}
      <AnimatePresence mode="wait">
        {s === "cold-open" && (
          <ConceptOverlay
            anchor="concept-card"
            key="concept"
            term="Short-lived credentials"
            definition="Short-lived credentials expire on their own, usually within an hour, so a stolen copy soon stops working."
            tag="OWASP NHI7:2025 · Long-Lived Secrets"
            exampleLabel="Example · Sysdig estimate"
            example={{
              meta: "Billing alert · now",
              title: "Your AWS charges spiked",
              body: (
                <>
                  Estimated charges: <span className="font-mono font-bold text-(--lumo-danger)">$46,080</span> in the last 24
                  hours.
                </>
              ),
              foot: "Usual: about $3/day",
            }}
          />
        )}
        {s === "side-by-side" && <Comparison key="table" />}
        {s === "how-to" && <HowTo key="howto" />}
      </AnimatePresence>
    </div>
  );
}

/* ---------- pieces ---------- */

function AppTile() {
  return (
    <g>
      <rect x={APP.x} y={APP.y} width={APP.w} height={APP.h} rx={14} fill={C.panel} stroke={C.faint} />
      <rect x={APP.x} y={APP.y} width={APP.w} height={26} rx={14} fill={C.panel2} />
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={APP.x + 16 + i * 14} cy={APP.y + 13} r={4} fill={C.faint} />
      ))}
      <text x={APP.x + 20} y={APP.y + 62} fill={C.ink} fontSize={18} fontWeight={600}>
        Support agent
      </text>
      <text x={APP.x + 20} y={APP.y + 84} fill={C.muted} fontSize={13}>
        your store · on Vercel
      </text>
      <rect x={APP.x + 20} y={APP.y + 102} width={150} height={10} rx={5} fill={C.panel2} />
      <rect x={APP.x + 20} y={APP.y + 120} width={110} height={10} rx={5} fill={C.panel2} />
    </g>
  );
}

function AwsCloud({ showSts }: { showSts: boolean }) {
  return (
    <g>
      <rect
        x={AWS.x}
        y={AWS.y}
        width={AWS.w}
        height={AWS.h}
        rx={18}
        fill="none"
        stroke={C.faint}
        strokeDasharray="4 6"
        strokeWidth={2}
      />
      <text x={AWS.x + 18} y={AWS.y + 30} fill={C.muted} fontSize={13}>
        Your AWS account
      </text>
      <rect x={BEDROCK.x} y={BEDROCK.y} width={BEDROCK.w} height={BEDROCK.h} rx={12} fill={C.panel} stroke={C.faint} />
      <text x={BEDROCK.x + BEDROCK.w / 2} y={BEDROCK.y + 28} textAnchor="middle" fill={C.ink} fontSize={15} fontWeight={600}>
        Claude on Bedrock
      </text>
      <text x={BEDROCK.x + BEDROCK.w / 2} y={BEDROCK.y + 48} textAnchor="middle" fill={C.muted} fontSize={12}>
        billed per token
      </text>
      <AnimatePresence>
        {showSts && (
          <motion.g key="sts" {...fade}>
            <rect x={STS.x} y={STS.y} width={STS.w} height={STS.h} rx={12} fill={C.panel} stroke={C.safe} strokeOpacity={0.6} />
            <text x={STS.x + STS.w / 2} y={STS.y + 24} textAnchor="middle" fill={C.ink} fontSize={14} fontWeight={600}>
              AWS STS
            </text>
            <text x={STS.x + STS.w / 2} y={STS.y + 42} textAnchor="middle" fill={C.muted} fontSize={11}>
              checks badges, issues passes
            </text>
            <Anchor id="sts-node" x={STS.x} y={STS.y} w={STS.w} h={STS.h} />
          </motion.g>
        )}
      </AnimatePresence>
    </g>
  );
}

function BillMeter({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const controls = animate(shown, value, {
      duration: value > shown ? 3.5 : 0.8,
      delay: value > shown ? 0.8 : 0,
      ease: "easeIn",
      onUpdate: (v) => setShown(v),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const danger = shown > 100;
  const color = danger ? C.danger : C.safe;
  return (
    <g>
      <rect x={740} y={36} width={210} height={74} rx={12} fill={C.panel} stroke={danger ? C.danger : C.faint} />
      <text x={758} y={60} fill={C.muted} fontSize={12}>
        AWS bill
      </text>
      <text x={758} y={94} fill={color} fontSize={26} fontWeight={700} fontFamily="var(--font-geist-mono)">
        ${Math.round(shown).toLocaleString("en-US")}
      </text>
      <text x={936} y={94} textAnchor="end" fill={C.muted} fontSize={12}>
        /day
      </text>
    </g>
  );
}

function Attacker() {
  const { x, y } = ATTACKER;
  return (
    <g>
      <circle cx={x} cy={y - 22} r={14} fill={C.panel2} stroke={C.danger} strokeWidth={2} />
      <path d={`M ${x - 24} ${y + 22} Q ${x} ${y - 14} ${x + 24} ${y + 22} Z`} fill={C.panel2} stroke={C.danger} strokeWidth={2} />
      <text x={x} y={y + 42} textAnchor="middle" fill={C.danger} fontSize={12}>
        someone, anywhere
      </text>
    </g>
  );
}

function OidcFlow({ replay }: { replay: boolean }) {
  const badgeStart = { x: LINE_X1 + 40, y: LINE_Y - 40 };
  const stsIn = { x: STS.x - 30, y: STS.y + 28 };
  const passHome = { x: LINE_X1 + 70, y: LINE_Y + 46 };

  if (replay) {
    // The attacker grabs a pass; it runs out; their request bounces.
    return (
      <g>
        <motion.g
          initial={{ x: passHome.x, y: passHome.y }}
          animate={{ x: ATTACKER.x - 40, y: ATTACKER.y - 50 }}
          transition={{ delay: 0.6, duration: 1.6, ease: "easeInOut" }}
        >
          <Badge x={0} y={0} color={C.safe} />
        </motion.g>
        <text x={ATTACKER.x - 40} y={ATTACKER.y - 78} textAnchor="middle" fontSize={12} fontWeight={600}>
          <Countdown from={180} to={0} duration={3} delay={2.2} />
        </text>
        <motion.circle
          r={6}
          fill={C.danger}
          initial={{ cx: ATTACKER.x, cy: ATTACKER.y - 40, opacity: 0 }}
          animate={{
            cx: [ATTACKER.x, STS.x + STS.w / 2, ATTACKER.x],
            cy: [ATTACKER.y - 40, STS.y + STS.h, ATTACKER.y - 40],
            opacity: [0, 1, 0],
          }}
          transition={{ delay: 5.4, duration: 1.4, times: [0, 0.5, 1] }}
        />
        <motion.text
          x={STS.x + STS.w / 2}
          y={STS.y + STS.h + 22}
          textAnchor="middle"
          fill={C.danger}
          fontSize={13}
          fontWeight={700}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 6.1 }}
        >
          ✕ pass expired, denied
        </motion.text>
        <Anchor id="sts-denied" x={STS.x + STS.w / 2 - 90} y={STS.y + STS.h + 8} w={180} h={18} />
        <Anchor id="fresh-pass" x={passHome.x - 22} y={passHome.y - 15} w={260} h={30} />
        {/* The real app keeps working with a fresh pass */}
        <Badge x={passHome.x} y={passHome.y} color={C.safe} />
        <text x={passHome.x + 32} y={passHome.y + 5} fontSize={12}>
          <tspan fill={C.muted}>your app: fresh pass, </tspan>
          <Countdown from={3599} to={3540} duration={60} delay={0} />
        </text>
      </g>
    );
  }

  return (
    <g>
      {/* 1. Vercel signs a badge */}
      <motion.g initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}>
        <text x={badgeStart.x - 22} y={badgeStart.y - 26} fill={C.ink} fontSize={12}>
          ① Vercel signs a badge: team · project · production
        </text>
      </motion.g>
      <motion.g
        initial={{ x: badgeStart.x, y: badgeStart.y, opacity: 0 }}
        animate={{
          x: [badgeStart.x, badgeStart.x, stsIn.x],
          y: [badgeStart.y, badgeStart.y, stsIn.y],
          opacity: [0, 1, 1],
        }}
        transition={{ duration: 2.6, delay: 0.4, times: [0, 0.3, 1], ease: "easeInOut" }}
      >
        <Badge x={0} y={0} color={C.blue} />
      </motion.g>

      {/* 2. AWS checks it */}
      <motion.text
        x={STS.x + STS.w / 2}
        y={STS.y + STS.h + 20}
        textAnchor="middle"
        fill={C.safe}
        fontSize={12}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 3.1 }}
      >
        ② signature ✓ project ✓ environment ✓
      </motion.text>

      {/* 3. A pass comes back */}
      <motion.g
        initial={{ x: stsIn.x, y: stsIn.y, opacity: 0 }}
        animate={{ x: passHome.x, y: passHome.y, opacity: 1 }}
        transition={{ delay: 3.8, duration: 1.6, ease: "easeInOut" }}
      >
        <Badge x={0} y={0} color={C.safe} />
      </motion.g>
      <motion.text
        x={passHome.x + 32}
        y={passHome.y + 5}
        fontSize={12}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 5.4 }}
      >
        <tspan fill={C.ink}>③ pass issued, </tspan>
        <Countdown from={3600} to={3540} duration={60} delay={5.4} />
      </motion.text>
      <Anchor id="fresh-pass" x={passHome.x - 22} y={passHome.y - 15} w={260} h={30} />
    </g>
  );
}

/* ---------- overlays ---------- */

function Comparison() {
  const rows = [
    ["Lifespan", "Until you revoke it", "About an hour"],
    ["Where it lives", "Everywhere it was copied", "Nowhere; issued fresh each time"],
    ["If it leaks", "A huge bill, then rotate everything", "It expires"],
    ["Setup", "Paste once", "About 3 steps, also once"],
  ];
  return (
    <motion.div {...overlayMotion} className="relative col-start-1 row-start-1 min-w-0 grid place-items-center p-3 sm:p-6">
      <table className="w-full max-w-3xl [overflow-wrap:anywhere] text-left text-sm sm:text-base">
        <thead>
          <tr className="text-(--lumo-muted)">
            <th className="py-2 pr-4 font-normal" />
            <th className="py-2 pr-4 font-semibold text-amber-900">🔑 Long-lived key</th>
            <th className="py-2 font-semibold text-(--lumo-safe)">🪪 Short-lived credentials</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, a, b], i) => (
            <motion.tr
              key={label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.25 }}
              className="border-t border-(--lumo-faint)"
            >
              <td className="py-3 pr-4 text-(--lumo-muted)">{label}</td>
              <td className="py-3 pr-4 text-(--lumo-ink)">{a}</td>
              <td className="py-3 text-(--lumo-ink)">{b}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  );
}

function HowTo() {
  const steps = [
    ["Add Vercel as an identity provider in AWS", "IAM → Identity providers → OpenID Connect, using your Vercel team's issuer URL."],
    ["Create a role that trusts only your project", "Scope the trust policy to your team, project and production environment, and let it call Bedrock only."],
    ["Use Vercel's AWS credentials helper", "@vercel/oidc-aws-credentials-provider swaps the badge for a pass. Delete the old access key."],
  ];
  return (
    <motion.div {...overlayMotion} className="relative col-start-1 row-start-1 min-w-0 grid place-items-center p-3 sm:p-6">
      <ol className="w-full max-w-2xl space-y-4">
        {steps.map(([title, body], i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.4 }}
            className="flex gap-4 rounded-xl bg-(--lumo-panel) p-4 ring-1 ring-(--lumo-faint)"
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-400/15 font-semibold text-(--lumo-safe)">
              {i + 1}
            </span>
            <div>
              <p className="font-semibold text-(--lumo-ink)">{title}</p>
              <p className="text-sm text-(--lumo-muted)">{body}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </motion.div>
  );
}
