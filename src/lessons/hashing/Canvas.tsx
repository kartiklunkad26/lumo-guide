"use client";

import { AnimatePresence, motion } from "motion/react";
import {
  AlertOverlay,
  Anchor,
  C,
  Flow,
  Label,
  MONO,
  Node,
  Stage,
  StepsOverlay,
  Wire,
  fade,
} from "@/components/canvas/kit";

// Geometry (viewBox 1000 x 560)
const TABLE = { x: 30, y: 50, w: 500, h: 290 };
const TABLE_RIGHT = TABLE.x + TABLE.w;
const rowY = (i: number) => TABLE.y + 106 + i * 40;
const rowMid = (i: number) => rowY(i) - 4;

// Real values: SHA-256(password), SHA-256(salt + password) and Argon2id (19 MiB, 2 passes), first 12 hex characters.
type Row = {
  email: string;
  pw: string | null;
  sha: string;
  salt: string;
  salted: string;
  argon: string;
};
const ROWS: Row[] = [
  {
    email: "maya@example.com",
    pw: "sunshine1",
    sha: "284fff3bd254",
    salt: "9f3a1c7e",
    salted: "0e73e591d851",
    argon: "cc4867b4bdc4",
  },
  {
    email: "liam@example.com",
    pw: "letmein22",
    sha: "e3a5ade78362",
    salt: "2b8d04f1",
    salted: "310ee497e5bf",
    argon: "2fd2d7894d32",
  },
  {
    email: "ana@example.com",
    pw: "sunshine1",
    sha: "284fff3bd254",
    salt: "c41e9a62",
    salted: "68814af409cd",
    argon: "a4f35c981907",
  },
  {
    email: "noah@example.com",
    pw: null,
    sha: "261da077be4b",
    salt: "7d0b3f58",
    salted: "29dc548ea21b",
    argon: "3ad1b587ca50",
  },
  {
    email: "zoe@example.com",
    pw: "dragon2024",
    sha: "75a4acb11c97",
    salt: "e6a2915c",
    salted: "ae31d22f56af",
    argon: "1ddff976aa7e",
  },
];
const CRACK_ORDER = [0, 2, 1, 4]; // the order the guesses land
// Most of the drawing sits in a translate(0 36) group. Its anchors are drawn outside it, with this added to y.
const DY = 36;

type Mode = "fast" | "salted" | "slow";
const MODE: Record<string, Mode | null> = {
  "cold-open": "fast",
  fingerprint: null,
  "one-way": null,
  "check-without-storing": "fast",
  guessing: "fast",
  reuse: "fast",
  salt: "salted",
  slow: "slow",
  quantum: "slow",
  "how-to": "slow",
};
const MODE_LABEL: Record<Mode, string> = {
  fast: "SHA-256, no salt",
  salted: "SHA-256 + salt",
  slow: "Argon2id + salt",
};

// The hash machine (fingerprint and one-way scenes)
const IN_A = { x: 50, y: 110, w: 250, h: 76 };
const IN_B = { x: 50, y: 300, w: 250, h: 76 };
const HASH = { x: 385, y: 195, w: 230, h: 96 };
const OUT_A = { x: 700, y: 110, w: 260, h: 76 };
const OUT_B = { x: 700, y: 300, w: 260, h: 76 };
const mid = (
  b: { x: number; y: number; w: number; h: number },
  side: "l" | "r",
): [number, number] => [side === "l" ? b.x : b.x + b.w, b.y + b.h / 2];

export function Canvas({ scene: s }: { scene: string }) {
  const mode = MODE[s] ?? null;
  const cracked = s === "guessing" || s === "reuse";

  const overlay =
    s === "cold-open" ? (
      <AlertOverlay
        anchor="concept-card"
        key="alert"
        meta="Forum post · 03:12"
        title="customers.csv: 12,400 rows"
        body="email, name, address, password_hash"
        foot="What's in that last column decides the damage."
      />
    ) : s === "how-to" ? (
      <StepsOverlay
        key="steps"
        steps={[
          [
            "Let your auth provider store passwords",
            "Clerk, Auth0, Supabase Auth and others use slow, salted hashing for you.",
          ],
          [
            "Otherwise, use Argon2id",
            "Through a well-known library with its defaults; bcrypt only on older systems that can't.",
          ],
          [
            "Never plain text, fast hashes or encryption",
            "Bare SHA-256 or MD5 is too fast, and encrypted passwords fall to whoever gets the key.",
          ],
          [
            "Check what your sign-up code does",
            "Generated code sometimes uses a fast hash. Upgrade old hashes as customers sign in, and offer passkeys.",
          ],
        ]}
      />
    ) : null;

  return (
    <Stage
      label={`Diagram for scene: ${s}`}
      dim={overlay !== null}
      overlay={overlay}
    >
      <g transform="translate(0 36)">
        {/* The customer table */}
        <AnimatePresence>
          {mode && (
            <motion.g key="table" {...fade}>
              <CustomerTable mode={mode} scene={s} cracked={cracked} />
            </motion.g>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {s === "check-without-storing" && (
            <motion.g key="check" {...fade}>
              <SignIn />
            </motion.g>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {s === "guessing" && (
            <motion.g key="guess" {...fade}>
              <Cracking />
            </motion.g>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {s === "reuse" && (
            <motion.g key="reuse" {...fade}>
              <Reuse />
            </motion.g>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {s === "salt" && (
            <motion.g key="salt" {...fade}>
              <Salting />
            </motion.g>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {s === "slow" && (
            <motion.g key="slow" {...fade}>
              <GuessRates />
            </motion.g>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {s === "quantum" && (
            <motion.g key="quantum" {...fade}>
              <QuantumOutlook />
            </motion.g>
          )}
        </AnimatePresence>
      </g>

      {/* Callout anchors for the shifted group above, in stage coordinates (outside its transform). */}
      {mode && <Anchor id="customer-table" x={TABLE.x} y={TABLE.y + DY} w={TABLE.w} h={TABLE.h} />}
      {s === "check-without-storing" && <Anchor id="signin-match" x={650} y={345 + DY} w={240} h={20} />}
      {s === "guessing" && <Anchor id="gpu-node" x={588} y={130 + DY} w={180} h={110} />}
      {s === "reuse" && <Anchor id="reuse-sites" x={640} y={50 + DY} w={320} h={376} />}
      {s === "salt" && (
        <Anchor id="maya-ana-salted" x={TABLE.x + TABLE.w / 2 - 195} y={TABLE.y + TABLE.h + 25 + DY} w={390} h={20} />
      )}
      {s === "slow" && <Anchor id="slow-hash-bar" x={584} y={196 + DY} w={200} h={50} />}
      {s === "quantum" && <Anchor id="quantum-node" x={590} y={50 + DY} w={370} h={96} />}

      {/* A hash, up close */}
      <AnimatePresence>
        {(s === "fingerprint" || s === "one-way") && (
          <motion.g key="machine" {...fade}>
            <HashMachine oneWay={s === "one-way"} />
          </motion.g>
        )}
      </AnimatePresence>
    </Stage>
  );
}

function CustomerTable({
  mode,
  scene,
  cracked,
}: {
  mode: Mode;
  scene: string;
  cracked: boolean;
}) {
  const t = TABLE;
  const salted = mode !== "fast";
  const hashX = salted ? t.x + 250 : t.x + 186;
  const tone =
    scene === "quantum" || scene === "slow"
      ? C.safe
      : cracked
        ? C.danger
        : undefined;
  const delayFor = (i: number) =>
    scene === "guessing" ? 1.4 + CRACK_ORDER.indexOf(i) * 0.5 : 0.2;

  return (
    <g>
      <Node x={t.x} y={t.y} w={t.w} h={t.h} tone={tone} />
      <text
        x={t.x + 18}
        y={t.y + 30}
        fill={C.ink}
        fontSize={15}
        fontWeight={600}
      >
        customers
      </text>
      <motion.text
        key={mode}
        x={t.x + t.w - 18}
        y={t.y + 30}
        textAnchor="end"
        fontSize={12}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        fill={mode === "fast" ? C.brass : C.safe}
      >
        password_hash: {MODE_LABEL[mode]}
      </motion.text>
      <text x={t.x + 18} y={t.y + 64} fill={C.muted} fontSize={11}>
        email
      </text>
      {salted && (
        <Label x={t.x + 176} y={t.y + 64} anchor="start" size={11}>
          salt
        </Label>
      )}
      <text x={hashX} y={t.y + 64} fill={C.muted} fontSize={11}>
        password_hash
      </text>
      {ROWS.map((r, i) => {
        const value =
          mode === "fast" ? r.sha : mode === "salted" ? r.salted : r.argon;
        const sameAsMaya =
          mode === "fast" &&
          (scene === "guessing" || scene === "reuse") &&
          r.sha === ROWS[0].sha;
        const diverged = scene === "salt" && r.pw === "sunshine1";
        const hashColor = sameAsMaya ? C.brass : diverged ? C.safe : C.ink;
        return (
          <g key={r.email}>
            <line
              x1={t.x + 14}
              x2={t.x + t.w - 14}
              y1={rowY(i) - 26}
              y2={rowY(i) - 26}
              stroke={C.faint}
            />
            {scene === "check-without-storing" && i === 0 && (
              <motion.rect
                x={t.x + 8}
                y={rowY(i) - 24}
                width={t.w - 16}
                height={36}
                rx={8}
                fill="none"
                stroke={C.safe}
                strokeWidth={2}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.4 }}
              />
            )}
            <text x={t.x + 18} y={rowY(i)} fill={C.ink} fontSize={13}>
              {r.email}
            </text>
            {salted && (
              <Label
                x={t.x + 176}
                y={rowY(i)}
                anchor="start"
                mono
                size={12.5}
                color={C.blue}
                delay={0.2 + i * 0.12}
              >
                {r.salt}
              </Label>
            )}
            <motion.text
              key={`${mode}-${i}`}
              x={hashX}
              y={rowY(i)}
              fill={hashColor}
              fontSize={12.5}
              fontFamily={MONO}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{
                delay: mode === "fast" ? 0 : 0.3 + i * 0.12,
                duration: 0.4,
              }}
            >
              {value}…
            </motion.text>
            {cracked && (
              <Label
                x={t.x + t.w - 18}
                y={rowY(i)}
                anchor="end"
                mono={r.pw !== null}
                size={12}
                weight={r.pw ? 600 : 400}
                color={r.pw ? C.danger : C.muted}
                delay={r.pw ? delayFor(i) : 3.4}
              >
                {r.pw
                  ? i === 2
                    ? "sunshine1 · same as maya"
                    : r.pw
                  : "not in any list"}
              </Label>
            )}
          </g>
        );
      })}
    </g>
  );
}

function HashMachine({ oneWay }: { oneWay: boolean }) {
  return (
    <g>
      {/* inputs */}
      <Node x={IN_A.x} y={IN_A.y} w={IN_A.w} h={IN_A.h}>
        <text
          x={IN_A.x + IN_A.w / 2}
          y={IN_A.y + 36}
          textAnchor="middle"
          fill={C.ink}
          fontSize={18}
          fontFamily={MONO}
        >
          sunshine1
        </text>
        <text
          x={IN_A.x + IN_A.w / 2}
          y={IN_A.y + 58}
          textAnchor="middle"
          fill={C.muted}
          fontSize={12}
        >
          a password
        </text>
      </Node>
      <Node
        x={IN_B.x}
        y={IN_B.y}
        w={IN_B.w}
        h={IN_B.h}
        tone={oneWay ? C.brass : undefined}
      >
        {oneWay ? (
          <motion.g key="pw2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <text
              x={IN_B.x + IN_B.w / 2}
              y={IN_B.y + 36}
              textAnchor="middle"
              fill={C.ink}
              fontSize={18}
              fontFamily={MONO}
            >
              sunshine<tspan fill={C.brass}>2</tspan>
            </text>
            <text
              x={IN_B.x + IN_B.w / 2}
              y={IN_B.y + 58}
              textAnchor="middle"
              fill={C.brass}
              fontSize={12}
            >
              one character changed
            </text>
          </motion.g>
        ) : (
          <motion.g
            key="file"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <FileIcon x={IN_B.x + 34} y={IN_B.y + 18} />
            <text x={IN_B.x + 70} y={IN_B.y + 36} fill={C.ink} fontSize={16}>
              invoice.pdf
            </text>
            <text x={IN_B.x + 70} y={IN_B.y + 56} fill={C.muted} fontSize={12}>
              a 2.4 MB file
            </text>
          </motion.g>
        )}
      </Node>

      {/* the hash function */}
      <Node
        x={HASH.x}
        y={HASH.y}
        w={HASH.w}
        h={HASH.h}
        title="SHA-256"
        sub="hash function"
        titleSize={20}
        tone={C.blue}
      />
      <Anchor id="hash-function" x={HASH.x} y={HASH.y} w={HASH.w} h={HASH.h} />

      {/* outputs */}
      <Node x={OUT_A.x} y={OUT_A.y} w={OUT_A.w} h={OUT_A.h}>
        <Label
          x={OUT_A.x + OUT_A.w / 2}
          y={OUT_A.y + 36}
          mono
          size={15}
          color={C.ink}
          delay={0.9}
        >
          284fff3bd254b48c…
        </Label>
        <Label x={OUT_A.x + OUT_A.w / 2} y={OUT_A.y + 58} delay={1.1}>
          its fingerprint, every time
        </Label>
      </Node>
      <Node
        x={OUT_B.x}
        y={OUT_B.y}
        w={OUT_B.w}
        h={OUT_B.h}
        tone={oneWay ? C.brass : undefined}
      >
        <Label
          key={oneWay ? "b2" : "b1"}
          x={OUT_B.x + OUT_B.w / 2}
          y={OUT_B.y + 36}
          mono
          size={15}
          color={oneWay ? C.brass : C.ink}
          delay={1.3}
        >
          {oneWay ? "d74c8b8f2204da32…" : "ea11267ae02902db…"}
        </Label>
        <Label
          key={oneWay ? "s2" : "s1"}
          x={OUT_B.x + OUT_B.w / 2}
          y={OUT_B.y + 58}
          color={oneWay ? C.brass : C.muted}
          delay={1.5}
        >
          {oneWay ? "nothing alike" : "same size as any input's"}
        </Label>
      </Node>

      <Wire from={mid(IN_A, "r")} to={[HASH.x, HASH.y + 30]} />
      <Wire from={mid(IN_B, "r")} to={[HASH.x, HASH.y + HASH.h - 30]} />
      <Wire from={[HASH.x + HASH.w, HASH.y + 30]} to={mid(OUT_A, "l")} />
      <Wire
        from={[HASH.x + HASH.w, HASH.y + HASH.h - 30]}
        to={mid(OUT_B, "l")}
      />
      <Flow
        from={mid(IN_A, "r")}
        to={[HASH.x, HASH.y + 30]}
        count={2}
        duration={1.4}
      />
      <Flow
        from={mid(IN_B, "r")}
        to={[HASH.x, HASH.y + HASH.h - 30]}
        count={2}
        duration={1.4}
        delay={0.3}
      />
      <Flow
        from={[HASH.x + HASH.w, HASH.y + 30]}
        to={mid(OUT_A, "l")}
        count={2}
        duration={1.4}
        delay={0.7}
        color={C.safe}
      />
      <Flow
        from={[HASH.x + HASH.w, HASH.y + HASH.h - 30]}
        to={mid(OUT_B, "l")}
        count={2}
        duration={1.4}
        delay={1}
        color={C.safe}
      />

      {oneWay ? (
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8 }}
        >
          <path
            d={`M ${OUT_A.x + OUT_A.w / 2} ${OUT_A.y} C ${OUT_A.x + OUT_A.w / 2} 62, ${IN_A.x + IN_A.w / 2} 62, ${IN_A.x + IN_A.w / 2} ${IN_A.y}`}
            fill="none"
            stroke={C.danger}
            strokeWidth={2}
            strokeDasharray="6 6"
          />
          <text
            x={500}
            y={52}
            textAnchor="middle"
            fill={C.danger}
            fontSize={14}
            fontWeight={600}
          >
            ✕ no way back from fingerprint to password
          </text>
          <Anchor id="no-way-back" x={330} y={38} w={340} h={20} />
        </motion.g>
      ) : (
        <Label x={500} y={460} size={15} color={C.ink} delay={1.8}>
          Same input, same fingerprint. Any size in, same size out.
        </Label>
      )}
    </g>
  );
}

function SignIn() {
  const L = { x: 590, y: 50, w: 360, h: 120 };
  const H = { x: 650, y: 214, w: 240, h: 60 };
  return (
    <g>
      <Node x={L.x} y={L.y} w={L.w} h={L.h}>
        <text
          x={L.x + 18}
          y={L.y + 28}
          fill={C.ink}
          fontSize={14}
          fontWeight={600}
        >
          Sign in
        </text>
        <rect
          x={L.x + 18}
          y={L.y + 40}
          width={L.w - 36}
          height={30}
          rx={6}
          fill={C.panel2}
        />
        <text x={L.x + 30} y={L.y + 60} fill={C.muted} fontSize={13}>
          maya@example.com
        </text>
        <rect
          x={L.x + 18}
          y={L.y + 78}
          width={L.w - 36}
          height={30}
          rx={6}
          fill={C.panel2}
        />
        <text
          x={L.x + 30}
          y={L.y + 98}
          fill={C.ink}
          fontSize={13}
          fontFamily={MONO}
        >
          sunshine1
        </text>
      </Node>
      <Node x={H.x} y={H.y} w={H.w} h={H.h} title="SHA-256" tone={C.blue} />
      <Flow from={[770, L.y + L.h]} to={[770, H.y]} count={2} duration={1.2} />
      <Label x={770} y={318} mono size={15} color={C.ink} delay={1.2}>
        284fff3bd254…
      </Label>
      <Flow
        from={[650, 314]}
        to={[TABLE_RIGHT, rowMid(0)]}
        color={C.safe}
        count={1}
        duration={1}
        delay={1.5}
        repeat={false}
      />
      <Label x={770} y={360} color={C.safe} size={15} weight={600} delay={2.4}>
        ✓ matches maya&apos;s row: signed in
      </Label>
      <Label x={770} y={392} delay={2.8}>
        The password itself is never stored.
      </Label>
    </g>
  );
}

function Cracking() {
  const W = { x: 820, y: 50, w: 150, h: 290 };
  const G = { x: 588, y: 130, w: 180, h: 110 };
  const words = [
    "123456",
    "password",
    "sunshine1",
    "qwerty",
    "letmein22",
    "iloveyou",
    "dragon2024",
    "…millions more",
  ];
  return (
    <g>
      <Node x={W.x} y={W.y} w={W.w} h={W.h}>
        <text x={W.x + 16} y={W.y + 28} fill={C.muted} fontSize={12}>
          common passwords
        </text>
        {words.map((w, i) => (
          <text
            key={w}
            x={W.x + 16}
            y={W.y + 60 + i * 28}
            fill={i === 7 ? C.muted : C.ink}
            fontSize={13}
            fontFamily={MONO}
          >
            {w}
          </text>
        ))}
      </Node>
      <Node x={G.x} y={G.y} w={G.w} h={G.h} tone={C.danger}>
        <Chip x={G.x + 40} y={G.y + 55} />
        <text
          x={G.x + 76}
          y={G.y + 50}
          fill={C.ink}
          fontSize={14}
          fontWeight={600}
        >
          Graphics card
        </text>
        <text x={G.x + 76} y={G.y + 70} fill={C.muted} fontSize={12}>
          running SHA-256
        </text>
      </Node>
      <Label
        x={G.x + G.w / 2}
        y={G.y + G.h + 28}
        color={C.danger}
        size={15}
        weight={700}
        delay={0.6}
      >
        ≈ 22 billion guesses
      </Label>
      <Label x={G.x + G.w / 2} y={G.y + G.h + 48} color={C.danger} delay={0.6}>
        every second
      </Label>
      <Flow
        from={[W.x, G.y + 55]}
        to={[G.x + G.w, G.y + 55]}
        count={4}
        duration={0.8}
        color={C.brass}
        r={4}
      />
      {CRACK_ORDER.map((i, k) => (
        <Flow
          key={i}
          from={[G.x, G.y + 55]}
          to={[TABLE_RIGHT, rowMid(i)]}
          color={C.danger}
          count={1}
          duration={0.6}
          delay={0.8 + k * 0.5}
          repeat={false}
        />
      ))}
      <Label
        x={TABLE.x + TABLE.w / 2}
        y={TABLE.y + TABLE.h + 40}
        color={C.danger}
        size={16}
        weight={700}
        delay={3.6}
      >
        4 of 5 cracked in seconds
      </Label>
      <Label x={TABLE.x + TABLE.w / 2} y={TABLE.y + TABLE.h + 64} delay={4}>
        maya and ana share a password, so one guess opened both
      </Label>
    </g>
  );
}

function Reuse() {
  const sites = [
    { name: "Email", row: 0, y: 50 },
    { name: "Bank", row: 1, y: 190 },
    { name: "Another store", row: 4, y: 330 },
  ];
  const X = 640;
  const W = 320;
  const H = 96;
  return (
    <g>
      {sites.map((site, k) => {
        const r = ROWS[site.row];
        return (
          <g key={site.name}>
            <Node x={X} y={site.y} w={W} h={H} tone={C.danger}>
              <text
                x={X + 18}
                y={site.y + 28}
                fill={C.ink}
                fontSize={14}
                fontWeight={600}
              >
                {site.name}
              </text>
              <text x={X + 18} y={site.y + 52} fill={C.muted} fontSize={12}>
                {r.email}
                <tspan fontFamily={MONO} fill={C.ink}>
                  {"  "}
                  {r.pw}
                </tspan>
              </text>
              <Label
                x={X + 18}
                y={site.y + 78}
                anchor="start"
                color={C.danger}
                weight={600}
                delay={1.4 + k * 0.5}
              >
                ✓ signed in
              </Label>
            </Node>
            <Flow
              from={[TABLE_RIGHT, rowMid(site.row)]}
              to={[X, site.y + H / 2]}
              color={C.danger}
              count={1}
              duration={1.1}
              delay={0.4 + k * 0.5}
            />
          </g>
        );
      })}
      <Label
        x={TABLE.x + TABLE.w / 2}
        y={TABLE.y + TABLE.h + 40}
        color={C.danger}
        size={15}
        weight={600}
        delay={2.6}
      >
        Reused passwords open accounts far beyond your store
      </Label>
    </g>
  );
}

function Salting() {
  const P = { x: 590, y: 50, w: 370, h: 190 };
  const rows: [string, string][] = [
    ["sunshine1", "284fff3bd254…"],
    ["letmein22", "e3a5ade78362…"],
    ["dragon2024", "75a4acb11c97…"],
  ];
  return (
    <g>
      <Node x={P.x} y={P.y} w={P.w} h={P.h}>
        <text x={P.x + 18} y={P.y + 30} fill={C.muted} fontSize={12}>
          attacker&apos;s precomputed fingerprints
        </text>
        {rows.map(([pw, h], i) => (
          <text
            key={pw}
            x={P.x + 18}
            y={P.y + 68 + i * 30}
            fill={C.ink}
            fontSize={13}
            fontFamily={MONO}
            style={{ whiteSpace: "pre" }}
          >
            {pw.padEnd(11)}→ {h}
          </text>
        ))}
        {rows.map(([pw], i) => (
          <motion.line
            key={pw}
            x1={P.x + 14}
            y1={P.y + 64 + i * 30}
            x2={P.x + 260}
            y2={P.y + 64 + i * 30}
            stroke={C.danger}
            strokeWidth={2}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: 1.6 + i * 0.2, duration: 0.4 }}
          />
        ))}
        <Label
          x={P.x + 18}
          y={P.y + P.h - 16}
          anchor="start"
          color={C.danger}
          weight={600}
          delay={2.1}
        >
          ✕ matches nothing in the salted table
        </Label>
      </Node>
      <Node
        x={P.x}
        y={290}
        w={P.w}
        h={64}
        title="SHA-256( salt + password )"
        titleSize={15}
        tone={C.blue}
      />
      <Label x={P.x + P.w / 2} y={384} delay={2.5}>
        Still fast, but now every customer is a separate job
      </Label>
      <Label
        x={TABLE.x + TABLE.w / 2}
        y={TABLE.y + TABLE.h + 40}
        color={C.safe}
        size={15}
        weight={600}
        delay={1.2}
      >
        maya and ana: same password, different fingerprints
      </Label>
    </g>
  );
}

function GuessRates() {
  const P = { x: 570, y: 50, w: 400, h: 240 };
  const BAR = { x: P.x + 20, w: P.w - 40 };
  return (
    <g>
      <Node x={P.x} y={P.y} w={P.w} h={P.h} />
      <text x={P.x + 20} y={P.y + 30} fill={C.muted} fontSize={12}>
        guesses per second, one graphics card
      </text>
      <text x={BAR.x} y={P.y + 70} fill={C.ink} fontSize={13} fontWeight={600}>
        SHA-256
      </text>
      <motion.rect
        x={BAR.x}
        y={P.y + 80}
        height={22}
        rx={4}
        fill={C.danger}
        initial={{ width: 0 }}
        animate={{ width: BAR.w }}
        transition={{ duration: 0.8, delay: 0.3 }}
      />
      <Label
        x={BAR.x}
        y={P.y + 124}
        anchor="start"
        mono
        size={13}
        color={C.danger}
        delay={0.8}
      >
        ≈ 22,000,000,000
      </Label>
      <text x={BAR.x} y={P.y + 160} fill={C.ink} fontSize={13} fontWeight={600}>
        bcrypt or Argon2id
      </text>
      <motion.rect
        x={BAR.x}
        y={P.y + 170}
        height={22}
        rx={1}
        fill={C.safe}
        initial={{ width: 0 }}
        animate={{ width: 3 }}
        transition={{ duration: 0.4, delay: 1.3 }}
      />
      <Label
        x={BAR.x + 14}
        y={P.y + 186}
        anchor="start"
        mono
        size={13}
        color={C.safe}
        delay={1.5}
      >
        ≈ thousands
      </Label>
      <Label x={BAR.x} y={P.y + 218} anchor="start" delay={1.9}>
        millions of times fewer guesses
      </Label>

      <Label x={P.x + P.w / 2} y={334} color={C.ink} size={13} delay={2.3}>
        Your sign-in pays a few milliseconds, once.
      </Label>
      <Label x={P.x + P.w / 2} y={356} size={13} delay={2.6}>
        An attacker pays it on every guess, for every customer.
      </Label>
      <Label x={TABLE.x + TABLE.w / 2} y={TABLE.y + TABLE.h + 40} delay={3}>
        Weak passwords can still fall, but slowly, one customer at a time.
      </Label>
    </g>
  );
}

function QuantumOutlook() {
  const Q = { x: 590, y: 50, w: 370, h: 96 };
  const holds = [
    "Hashes like SHA-256",
    "Argon2id and bcrypt",
    "Symmetric encryption like AES-256",
  ];
  const breaks = ["Key exchange", "Signatures and certificates"];
  return (
    <g>
      <Node x={Q.x} y={Q.y} w={Q.w} h={Q.h} tone={C.violet}>
        <Atom x={Q.x + 50} y={Q.y + Q.h / 2} />
        <text
          x={Q.x + 100}
          y={Q.y + 44}
          fill={C.ink}
          fontSize={15}
          fontWeight={600}
        >
          A large quantum computer
        </text>
        <text x={Q.x + 100} y={Q.y + 66} fill={C.muted} fontSize={12}>
          against hashes: faster guessing, no shortcut
        </text>
      </Node>
      <Label
        x={Q.x}
        y={190}
        anchor="start"
        color={C.safe}
        size={13}
        weight={700}
        delay={0.4}
      >
        HOLDS UP
      </Label>
      {holds.map((h, i) => (
        <Label
          key={h}
          x={Q.x}
          y={218 + i * 26}
          anchor="start"
          color={C.ink}
          size={14}
          delay={0.6 + i * 0.25}
        >
          ✓ {h}
        </Label>
      ))}
      <Label
        x={Q.x}
        y={330}
        anchor="start"
        color={C.danger}
        size={13}
        weight={700}
        delay={1.5}
      >
        BREAKS
      </Label>
      {breaks.map((h, i) => (
        <Label
          key={h}
          x={Q.x}
          y={358 + i * 26}
          anchor="start"
          color={C.ink}
          size={14}
          delay={1.7 + i * 0.25}
        >
          ✕ {h}
        </Label>
      ))}
      <Label x={Q.x} y={430} anchor="start" color={C.violet} delay={2.4}>
        Those two are a separate topic.
      </Label>
      <Label
        x={TABLE.x + TABLE.w / 2}
        y={TABLE.y + TABLE.h + 40}
        color={C.safe}
        size={15}
        weight={600}
        delay={1}
      >
        Your salted, slow hashes stay safe
      </Label>
    </g>
  );
}

function FileIcon({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path
        d={`M ${x - 14} ${y} h 20 l 10 10 v 30 h -30 z`}
        fill="none"
        stroke={C.muted}
        strokeWidth={2}
      />
      <path
        d={`M ${x + 6} ${y} v 10 h 10`}
        fill="none"
        stroke={C.muted}
        strokeWidth={2}
      />
    </g>
  );
}

function Chip({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect
        x={x - 18}
        y={y - 18}
        width={36}
        height={36}
        rx={4}
        fill={C.panel2}
        stroke={C.danger}
        strokeWidth={2}
      />
      <rect
        x={x - 8}
        y={y - 8}
        width={16}
        height={16}
        rx={2}
        fill={C.danger}
        opacity={0.6}
      />
      {[-10, 0, 10].map((d) => (
        <g key={d} stroke={C.danger} strokeWidth={2}>
          <line x1={x + d} y1={y - 18} x2={x + d} y2={y - 25} />
          <line x1={x + d} y1={y + 18} x2={x + d} y2={y + 25} />
          <line x1={x - 18} y1={y + d} x2={x - 25} y2={y + d} />
          <line x1={x + 18} y1={y + d} x2={x + 25} y2={y + d} />
        </g>
      ))}
    </g>
  );
}

function Atom({ x, y }: { x: number; y: number }) {
  return (
    <g>
      {[0, 60, 120].map((a) => (
        <ellipse
          key={a}
          cx={x}
          cy={y}
          rx={26}
          ry={9}
          fill="none"
          stroke={C.violet}
          strokeWidth={2}
          transform={`rotate(${a} ${x} ${y})`}
        />
      ))}
      <circle cx={x} cy={y} r={4} fill={C.violet} />
    </g>
  );
}
