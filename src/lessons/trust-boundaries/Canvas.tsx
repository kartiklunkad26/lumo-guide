"use client";

import { motion } from "motion/react";
import { C, Flow, Label, Stage, Wire } from "@/components/canvas/kit";

function Card({ x, y, w = 230, title, lines = [], color = C.blue }: { x: number; y: number; w?: number; title: string; lines?: string[]; color?: string }) {
  const h = 62 + lines.length * 29;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={16} fill={C.panel} stroke={color} strokeWidth={2} />
    <rect x={x} y={y + 17} width={5} height={h - 34} rx={2} fill={color} />
    <text x={x + 20} y={y + 33} fill={color} fontSize={21} fontWeight={650}>{title}</text>
    {lines.map((line, i) => <text key={line} x={x + 20} y={y + 67 + i * 29} fill={C.ink} fontSize={18}>{line}</text>)}
  </g>;
}

function Arrow({ from, to, color = C.blue }: { from: [number, number]; to: [number, number]; color?: string }) {
  return <><Wire from={from} to={to} color={color} /><Flow from={from} to={to} color={color} count={2} duration={2.4} /></>;
}

function Caption({ text, color = C.muted }: { text: string; color?: string }) {
  return <Label x={500} y={505} size={20} color={color} weight={500}>{text}</Label>;
}

function BoundaryFlow({ scene }: { scene: string }) {
  const proposal = scene === "model-proposal";
  const layered = scene === "layer-controls";
  const finished = scene === "follow-one-request";
  const labels = finished
    ? [["Maria's ticket", "Order 4471", "$40 requested"], ["Validate", "Fields accepted", "Owner: Maria"], ["Approve", "4471 · $40", "Exact match"], ["Execute", "Refund $40", "Safe text reply"]]
    : layered
      ? [["Input screening", "Can miss text", "No permissions"], ["Model", "May be wrong", "Proposes action"], ["Server policy", "Checks owner", "Checks approval"], ["Payments", "Allowed action", "Limited scope"]]
      : [["Customer", "Describes issue", "No tool authority"], ["Support model", "Reads the ticket", "Proposes refund"], ["Tool gateway", "Verifies owner", "Applies policy"], ["Payments", "Executes only", "authorized calls"]];
  const colors = [C.brass, C.violet, C.safe, C.blue];
  return <>
    <rect x={24} y={135} width={452} height={260} rx={20} fill="none" stroke={C.faint} strokeDasharray="8 7" />
    <rect x={505} y={135} width={470} height={260} rx={20} fill="none" stroke={C.safe} strokeDasharray="8 7" />
    <Label x={250} y={117} size={17}>INTERPRET INFORMATION</Label>
    <Label x={740} y={117} size={17} color={C.safe}>ENFORCE THE DECISION</Label>
    {labels.map(([title, ...lines], i) => <g key={title}>
      {i < 3 && <Arrow from={[244 + i * 245, 265]} to={[270 + i * 245, 265]} color={colors[i]} />}
      <Card x={40 + i * 245} y={205} w={205} title={title} lines={lines} color={colors[i]} />
    </g>)}
    {proposal && <>
      <Label x={500} y={440} size={22} color={C.danger} weight={600}>The model cannot approve its own refund.</Label>
      <Caption text="Policy failure or missing approval → no payment request" />
    </>}
    {layered && <Caption text="An incorrect proposal can still end at a correct denial." color={C.safe} />}
    {finished && <Caption text="Change the order's owner → stop at the ownership check." color={C.safe} />}
    {!proposal && !layered && !finished && <Caption text="Information crosses the boundary. Authority must be checked." />}
  </>;
}

export function Canvas({ scene }: { scene: string }) {
  const headings: Record<string, string> = {
    "boundary-map": "FOLLOW THE REQUEST, FIND THE DECISIONS",
    "keep-provenance": "THE SOURCE STAYS ATTACHED",
    "validate-shape": "TWO QUESTIONS, TWO CHECKS",
    "separate-data": "MATCH THE CONTROL TO THE INTERPRETER",
    "model-proposal": "THE APPLICATION HOLDS THE AUTHORITY",
    "bind-approval": "COMPARE THE ACTION WITH ITS APPROVAL",
    "handle-output": "THE CONSUMER DETERMINES THE CONTEXT",
    "layer-controls": "EACH LAYER HAS A DIFFERENT JOB",
    "follow-one-request": "ONE ALLOWED REQUEST, END TO END",
  };
  return <Stage label={`Diagram for scene: ${scene}`}>
    <motion.g key={scene} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Label x={500} y={56} size={21} weight={650} color={C.ink}>{headings[scene] ?? headings["boundary-map"]}</Label>

      {["boundary-map", "model-proposal", "layer-controls", "follow-one-request"].includes(scene) && <BoundaryFlow scene={scene} />}

      {scene === "keep-provenance" && <>
        <Arrow from={[300, 225]} to={[380, 225]} color={C.brass} />
        <Arrow from={[620, 225]} to={[700, 225]} color={C.brass} />
        <Card x={60} y={150} w={240} title="Customer ticket" lines={["Ticket #82 · Maria", "Customer-authored"]} color={C.brass} />
        <Card x={380} y={150} w={240} title="Stored ticket" lines={["Same ticket #82", "Same origin"]} color={C.brass} />
        <Card x={700} y={150} w={240} title="Retrieved context" lines={["Source: ticket #82", "Still customer data"]} color={C.brass} />
        <Card x={220} y={365} w={560} title="Application-controlled policy" lines={["Stored separately · identified separately"]} color={C.safe} />
        <Caption text="Moving data through trusted infrastructure does not promote its authority." />
      </>}

      {scene === "validate-shape" && <>
        <Card x={45} y={150} w={260} title="Proposed refund" lines={["order: 8802", "amount: 40", "currency: USD"]} color={C.violet} />
        <Arrow from={[305, 245]} to={[380, 245]} />
        <Card x={380} y={170} w={240} title="Field validation" lines={["Known fields", "Types and bounds"]} color={C.safe} />
        <Arrow from={[620, 245]} to={[695, 245]} />
        <Card x={695} y={150} w={260} title="Ownership check" lines={["Session → Maria", "Order owner → Dev", "Does not match"]} color={C.danger} />
        <Label x={500} y={405} size={25} weight={650} color={C.danger}>Valid fields · unauthorized order · denied</Label>
        <Caption text="The application obtains identity and ownership from trusted sources." />
      </>}

      {scene === "separate-data" && <>
        <Card x={50} y={130} w={250} title="Fixed SQL query" lines={["Application structure"]} color={C.blue} />
        <Card x={50} y={260} w={250} title="Order ID value" lines={["4471 · bound parameter"]} color={C.brass} />
        <Arrow from={[300, 185]} to={[380, 230]} />
        <Arrow from={[300, 315]} to={[380, 265]} color={C.brass} />
        <Card x={380} y={200} w={250} title="Database API" lines={["Values remain data", "Query shape is fixed"]} color={C.safe} />
        <Card x={690} y={130} w={260} title="Structured prompt" lines={["Policy section", "Customer-data section"]} color={C.violet} />
        <Card x={690} y={320} w={260} title="Model proposal" lines={["Still needs tool checks"]} color={C.brass} />
        <Arrow from={[820, 250]} to={[820, 320]} color={C.violet} />
        <Caption text="Structured data and structured prompts provide different guarantees." />
      </>}

      {scene === "bind-approval" && <>
        <Card x={50} y={125} w={350} title="Recorded approval" lines={["Maria · order 4471", "$40 · original destination"]} color={C.safe} />
        <Card x={50} y={320} w={350} title="Changed proposal" lines={["Maria · order 4471", "$400 · same destination"]} color={C.danger} />
        <Arrow from={[400, 185]} to={[505, 260]} color={C.safe} />
        <Arrow from={[400, 380]} to={[505, 290]} color={C.danger} />
        <Card x={505} y={220} w={230} title="Compare" lines={["Exact parameters?", "No: amount changed"]} color={C.danger} />
        <Wire from={[735, 280]} to={[795, 280]} color={C.danger} />
        <Card x={795} y={220} w={165} title="Stop" lines={["New approval", "required"]} color={C.danger} />
        <Caption text="A decision about one action cannot silently become approval for another." />
      </>}

      {scene === "handle-output" && <>
        <Card x={45} y={205} w={235} title="Model reply" lines={["Words, markup, links", "Untrusted output"]} color={C.violet} />
        <Arrow from={[280, 265]} to={[370, 175]} />
        <Arrow from={[280, 280]} to={[370, 365]} color={C.brass} />
        <Card x={370} y={115} w={270} title="Display as text" lines={["Safe text rendering", "Markup stays visible"]} color={C.safe} />
        <Card x={370} y={305} w={270} title="Support rich HTML" lines={["Maintained sanitizer", "Allowed content only"]} color={C.brass} />
        <Arrow from={[640, 175]} to={[715, 245]} color={C.safe} />
        <Arrow from={[640, 365]} to={[715, 285]} color={C.brass} />
        <Card x={715} y={205} w={240} title="Browser" lines={["Checks for this context", "Links checked too"]} color={C.blue} />
        <Caption text="Earlier validation does not decide how a browser interprets the response." />
      </>}
    </motion.g>
  </Stage>;
}
