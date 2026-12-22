"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { C, Flow, Label, Stage, Wire } from "@/components/canvas/kit";

function Box({ x, y, w = 230, h = 100, title, lines = [], tone = C.blue }: {
  x: number; y: number; w?: number; h?: number; title: string; lines?: string[]; tone?: string;
}) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={16} fill={C.panel} stroke={tone} strokeWidth={2} />
    <text x={x + w / 2} y={y + 35} fill={tone} textAnchor="middle" fontSize={23} fontWeight={650}>{title}</text>
    {lines.map((line, i) => <text key={line} x={x + w / 2} y={y + 65 + i * 26} fill={C.ink} textAnchor="middle" fontSize={19}>{line}</text>)}
  </g>;
}

function Connect({ from, to, tone = C.blue, active = true }: { from: [number, number]; to: [number, number]; tone?: string; active?: boolean }) {
  return <g><Wire from={from} to={to} color={tone} />{active && <Flow from={from} to={to} color={tone} count={2} />}</g>;
}

function Heading({ children, caption }: { children: ReactNode; caption?: string }) {
  return <g>
    <Label x={500} y={57} size={27} color={C.ink} weight={650}>{children}</Label>
    {caption && <Label x={500} y={89} size={19}>{caption}</Label>}
  </g>;
}

function Segments({ x, y, count, filled, tone = C.safe, size = 36 }: {
  x: number; y: number; count: number; filled: number; tone?: string; size?: number;
}) {
  return <g>{Array.from({ length: count }, (_, i) => <motion.rect key={i} x={x + i * (size + 8)} y={y} width={size} height={size} rx={6}
    fill={i < filled ? tone : C.panel} stroke={tone} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.06 }} />)}</g>;
}

function Diagram({ scene }: { scene: string }) {
  switch (scene) {
    case "resource-envelope":
      return <>
        <Heading caption="One support question consumes several finite resources">Accept only work that fits</Heading>
        <Box x={55} y={205} title="Customer" lines={["Where is my order?"]} />
        <Connect from={[285, 255]} to={[385, 255]} />
        <rect x={355} y={130} width={320} height={300} rx={24} fill={C.panel2} stroke={C.safe} strokeWidth={3} />
        <Label x={515} y={165} size={21} weight={600} color={C.safe}>Resource envelope</Label>
        <Box x={385} y={205} w={260} title="Support agent" lines={["One bounded task"]} tone={C.safe} />
        <Label x={515} y={355} size={20}>Time · capacity · spending</Label>
        <Connect from={[675, 255]} to={[735, 255]} tone={C.safe} />
        <Box x={735} y={205} w={210} title="Model call" lines={["Paid work"]} />
        <Label x={500} y={485} size={22} color={C.safe}>No capacity? Send backpressure before starting.</Label>
      </>;
    case "different-dials": {
      const dials = [
        { label: "Rate", value: "Arrivals per time window", fill: 0.62, color: C.blue },
        { label: "Burst", value: "Arrivals admitted together", fill: 0.4, color: C.violet },
        { label: "Concurrency", value: "Calls running right now", fill: 0.75, color: C.safe },
        { label: "Tokens", value: "Input and output per call", fill: 0.5, color: C.brass },
        { label: "Spending", value: "Credits over a period", fill: 0.8, color: C.danger },
      ];
      return <><Heading>Different resources need different dials</Heading>{dials.map((d, i) => <g key={d.label}>
        <Label x={65} y={145 + i * 77} anchor="start" size={22} color={d.color} weight={650}>{d.label}</Label>
        <rect x={260} y={123 + i * 77} width={220} height={24} rx={12} fill={C.panel} />
        <motion.rect x={260} y={123 + i * 77} height={24} rx={12} fill={d.color} initial={{ width: 0 }} animate={{ width: 220 * d.fill }} transition={{ duration: 0.6, delay: i * 0.1 }} />
        <Label x={520} y={145 + i * 77} anchor="start" size={20}>{d.value}</Label>
      </g>)}</>;
    }
    case "price-the-work":
      return <>
        <Heading caption="Made-up tariff, measured in credits">Calculate the maximum before the call</Heading>
        <Box x={65} y={150} w={310} h={135} title="Input: 2,000 tokens" lines={["1 credit / 1,000 tokens", "2 credits"]} />
        <Label x={420} y={225} size={34} color={C.ink}>+</Label>
        <Box x={465} y={150} w={310} h={135} title="Output: up to 1,000" lines={["4 credits / 1,000 tokens", "Up to 4 credits"]} tone={C.violet} />
        <Connect from={[220, 285]} to={[390, 355]} />
        <Connect from={[620, 285]} to={[575, 355]} tone={C.violet} />
        <Box x={330} y={355} w={340} h={110} title="Reserve 6 credits" lines={["2 input + 4 maximum output"]} tone={C.safe} />
        <Label x={500} y={515} size={20}>500 output tokens → actual cost is 2 + 2 = 4 credits</Label>
      </>;
    case "admit-before-work":
      return <>
        <Heading caption="Every route reaches the same server-side gate">Decide before spending</Heading>
        <Box x={55} y={160} w={235} h={135} title="Request" lines={["Verified customer", "Bounded payload"]} />
        <Connect from={[290, 225]} to={[385, 225]} />
        <Box x={385} y={145} w={250} h={165} title="Admission gate" lines={["Rate + free slot", "Reserve credits", "All checks pass"]} tone={C.safe} />
        <Connect from={[635, 225]} to={[735, 225]} tone={C.safe} />
        <Box x={735} y={175} w={210} title="Provider" lines={["Start paid work"]} tone={C.safe} />
        <Connect from={[510, 310]} to={[510, 385]} tone={C.danger} active={false} />
        <Box x={335} y={385} w={350} h={100} title="No allowance / no slot" lines={["Decline or defer within a bound"]} tone={C.danger} />
      </>;
    case "reserve-together":
      return <>
        <Heading caption="Shared allowance starts at 10 credits">One decision, one atomic update</Heading>
        <Box x={55} y={145} w={245} title="Worker A" lines={["Reserve 6 credits"]} />
        <Box x={55} y={335} w={245} title="Worker B" lines={["Reserve 6 credits"]} tone={C.danger} />
        <Connect from={[300, 195]} to={[440, 245]} />
        <Connect from={[300, 385]} to={[440, 305]} tone={C.danger} active={false} />
        <Box x={440} y={190} w={300} h={175} title="Shared ledger" lines={["A: 10 − 6 = 4 available", "B: 4 < 6 → decline", "Check + reserve together"]} tone={C.safe} />
        <Connect from={[740, 245]} to={[875, 245]} tone={C.safe} />
        <Label x={875} y={215} size={23} color={C.safe} weight={600}>A runs</Label>
        <Label x={875} y={335} size={23} color={C.danger} weight={600}>B waits</Label>
        <Label x={500} y={490} size={21}>Reading the balance and reserving later creates a race.</Label>
      </>;
    case "settle-what-ran":
      return <>
        <Heading caption="Every small square is one credit">Account for the reservation once</Heading>
        <Label x={65} y={165} anchor="start" size={22}>Before</Label>
        <Segments x={280} y={135} count={10} filled={10} tone={C.safe} />
        <Label x={760} y={161} anchor="start" size={20}>10 available</Label>
        <Label x={65} y={275} anchor="start" size={22}>Reserved</Label>
        <Segments x={280} y={245} count={6} filled={6} tone={C.violet} />
        <Segments x={544} y={245} count={4} filled={4} tone={C.safe} />
        <Label x={760} y={271} anchor="start" size={20}>6 held · 4 free</Label>
        <Label x={65} y={385} anchor="start" size={22}>Settled</Label>
        <Segments x={280} y={355} count={4} filled={4} tone={C.brass} />
        <Segments x={456} y={355} count={6} filled={6} tone={C.safe} />
        <Label x={760} y={381} anchor="start" size={20}>4 spent · 6 free</Label>
        <Label x={500} y={480} size={21} color={C.safe}>Reservation R-42: actual charge 4, unused allowance 2</Label>
        <Label x={500} y={515} size={19}>Repeated completion event? R-42 is already settled.</Label>
      </>;
    case "retry-budget":
      return <>
        <Heading caption="Example: one original attempt + at most two retries">Retries stay inside the same envelope</Heading>
        <Box x={45} y={170} w={230} title="Attempt 1" lines={["Transient error"]} tone={C.danger} />
        <Box x={385} y={170} w={230} title="Attempt 2" lines={["Check allowance again"]} tone={C.brass} />
        <Box x={725} y={170} w={230} title="Attempt 3" lines={["Final permitted attempt"]} tone={C.safe} />
        <Connect from={[275, 220]} to={[385, 220]} tone={C.brass} />
        <Connect from={[615, 220]} to={[725, 220]} tone={C.brass} />
        <Label x={330} y={320} size={19}>Short wait</Label>
        <Label x={670} y={320} size={19}>Longer wait</Label>
        <Label x={500} y={365} size={20}>Jitter varies the wait so callers do not arrive together</Label>
        <rect x={100} y={415} width={800} height={65} rx={16} fill={C.panel2} stroke={C.safe} />
        <Label x={500} y={455} size={23} color={C.safe} weight={600}>One total deadline · one remaining cost allowance</Label>
      </>;
    case "deadline-not-refund":
      return <>
        <Heading>A deadline and a provider have separate clocks</Heading>
        <Label x={60} y={162} anchor="start" size={22}>Your app</Label>
        <Label x={60} y={315} anchor="start" size={22}>Provider</Label>
        <Wire from={[240, 155]} to={[880, 155]} />
        <Wire from={[240, 310]} to={[880, 310]} />
        <motion.line x1={240} y1={155} y2={155} stroke={C.blue} strokeWidth={8} initial={{ x2: 240 }} animate={{ x2: 570 }} transition={{ duration: 1 }} />
        <motion.line x1={240} y1={310} y2={310} stroke={C.brass} strokeWidth={8} initial={{ x2: 240 }} animate={{ x2: 820 }} transition={{ duration: 1.8 }} />
        <line x1={570} y1={120} x2={570} y2={355} stroke={C.danger} strokeDasharray="6 6" strokeWidth={2} />
        <Label x={570} y={205} size={20} color={C.danger}>10s: app stops waiting</Label>
        <Label x={760} y={360} size={20} color={C.brass}>Remote work may continue</Label>
        <Box x={255} y={410} w={490} h={95} title="Cancellation requested ≠ refund" lines={["Reconcile usage before releasing allowance"]} tone={C.danger} />
      </>;
    case "fair-shares":
      return <>
        <Heading caption="Verified tenant identity chooses the allowance">Local fairness, global protection</Heading>
        <Box x={45} y={145} w={285} h={140} title="Customer A" lines={["2 of 2 active calls", "Next call waits"]} tone={C.brass} />
        <Box x={45} y={340} w={285} h={140} title="Customer B" lines={["1 of 2 active calls", "Has room for one more"]} tone={C.safe} />
        <Connect from={[330, 215]} to={[475, 255]} tone={C.brass} active={false} />
        <Connect from={[330, 410]} to={[475, 320]} tone={C.safe} />
        <rect x={475} y={175} width={450} height={230} rx={20} fill={C.panel} stroke={C.blue} strokeWidth={2} />
        <Label x={700} y={225} size={25} color={C.blue} weight={600}>Service-wide capacity</Label>
        <Segments x={550} y={265} count={4} filled={3} size={65} tone={C.blue} />
        <Label x={700} y={375} size={22}>3 of 4 slots occupied</Label>
        <Label x={700} y={465} size={21}>Tenant allowance AND shared allowance</Label>
      </>;
    case "recover-deliberately":
    default:
      return <>
        <Heading caption="A dependency circuit breaker reacts to repeated failure">Pause, probe, then recover</Heading>
        <Box x={45} y={170} w={240} h={125} title="Closed" lines={["Calls flow", "Monitor outcomes"]} tone={C.safe} />
        <Connect from={[285, 230]} to={[380, 230]} tone={C.danger} />
        <Box x={380} y={170} w={240} h={125} title="Open" lines={["Calls paused", "Give recovery time"]} tone={C.danger} />
        <Connect from={[620, 230]} to={[715, 230]} tone={C.brass} />
        <Box x={715} y={170} w={240} h={125} title="Half-open" lines={["Limited probe", "Recover or pause again"]} tone={C.brass} />
        <path d="M835 310 V355 H165 V310" fill="none" stroke={C.safe} strokeWidth={2} strokeDasharray="7 7" />
        <Label x={500} y={390} size={20} color={C.safe}>Healthy probe → restore normal admission checks</Label>
        <rect x={100} y={430} width={800} height={75} rx={16} fill={C.panel2} />
        <Label x={500} y={461} size={20} weight={600}>Budget exhausted or accounting unavailable?</Label>
        <Label x={500} y={489} size={19}>The store pauses paid chat and offers cached help.</Label>
      </>;
  }
}

export function Canvas({ scene }: { scene: string }) {
  return <Stage label={`Diagram for scene: ${scene}`}>
    <motion.g key={scene} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.35 }}>
      <Diagram scene={scene} />
    </motion.g>
  </Stage>;
}
