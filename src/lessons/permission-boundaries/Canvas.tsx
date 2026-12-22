"use client";

import { motion } from "motion/react";
import { C, Flow, Label, Stage, Wire } from "@/components/canvas/kit";

function Card({ x, y, w = 240, title, lines = [], color = C.blue }: { x: number; y: number; w?: number; title: string; lines?: string[]; color?: string }) {
  const h = 60 + lines.length * 28;
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={15} fill={C.panel} stroke={color} strokeWidth={2} />
    <text x={x + 19} y={y + 33} fill={color} fontSize={21} fontWeight={650}>{title}</text>
    {lines.map((line, i) => <text key={line} x={x + 19} y={y + 65 + i * 28} fill={C.ink} fontSize={18}>{line}</text>)}
  </g>;
}

function Arrow({ from, to, color = C.blue }: { from: [number, number]; to: [number, number]; color?: string }) {
  return <><Wire from={from} to={to} color={color} /><Flow from={from} to={to} color={color} count={2} duration={2.2} /></>;
}

function Caption({ children, color = C.muted }: { children: string; color?: string }) {
  return <Label x={500} y={512} size={20} weight={500} color={color}>{children}</Label>;
}

function DecisionRows({ test = false }: { test?: boolean }) {
  const rows = test
    ? [["Pine · read · assigned order", "ALLOW", C.safe], ["Moss · read · another store", "DENY", C.danger], ["Pine · delete · assigned order", "DENY", C.danger], ["Pine · read · policy unavailable", "STOP", C.brass]]
    : [["order.read · assigned Pine order", "ALLOW", C.safe], ["reply.draft · assigned Pine ticket", "ALLOW", C.safe], ["orders.export · new operation", "DENY", C.danger], ["unknown action / missing policy", "STOP", C.brass]];
  return <>
    <Label x={80} y={128} anchor="start" size={19} weight={650}>REQUEST</Label>
    <Label x={820} y={128} size={19} weight={650}>DECISION</Label>
    {rows.map(([label, result, color], i) => <g key={label}>
      <rect x={55} y={150 + i * 77} width={890} height={60} rx={12} fill={C.panel} stroke={C.faint} />
      <Label x={80} y={188 + i * 77} anchor="start" size={22} color={C.ink}>{label}</Label>
      <motion.rect x={755} y={162 + i * 77} width={130} height={36} rx={18} fill={color} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.14 }} />
      <Label x={820} y={187 + i * 77} size={18} weight={650} color="#ffffff">{result}</Label>
    </g>)}
    <Caption>{test ? "Exercise the actual API or tool executor with fictional records." : "No applicable allowance means no access."}</Caption>
  </>;
}

export function Canvas({ scene }: { scene: string }) {
  const headings: Record<string, string> = {
    "policy-decision": "MAKE LEAST PRIVILEGE A CONCRETE DECISION",
    "request-tuple": "REQUESTED VALUES MEET TRUSTED FACTS",
    "default-deny": "ACCESS IS DELIBERATELY GRANTED",
    "same-action-other-order": "SAME ACTION, DIFFERENT RESOURCE",
    "enforce-at-service": "EVERY PATH MEETS THE SAME CHECK",
    "ambient-authority": "COUNT THE AUTHORITY AVAILABLE TO THE PROCESS",
    "sandbox-and-policy": "PROCESS REACH AND SERVICE PERMISSIONS",
    "narrow-over-time": "KEEP THE GRANT ALIGNED WITH THE TASK",
    "test-the-boundary": "CHANGE ONE FACT, PREDICT THE DECISION",
  };
  return <Stage label={`Diagram for scene: ${scene}`}>
    <motion.g key={scene} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Label x={500} y={56} size={21} weight={650} color={C.ink}>{headings[scene] ?? headings["policy-decision"]}</Label>

      {["policy-decision", "request-tuple"].includes(scene) && <>
        {[
          { title: "Actor", lines: ["Support worker", "Verified identity"], color: C.violet },
          { title: "Action", lines: ["Read order", "order.read"], color: C.blue },
          { title: "Resource", lines: ["Order 4471", "Store: Pine"], color: C.brass },
          { title: "Conditions", lines: ["Assigned to Pine", "Current assignment"], color: C.safe },
        ].map((item, i) => <g key={item.title}>
          <Card x={35 + i * 245} y={140} w={210} {...item} />
          <Wire from={[140 + i * 245, 256]} to={[500, 350]} color={item.color} />
        </g>)}
        <Card x={305} y={350} w={390} title="Policy decision" lines={["All required conditions hold → allow"]} color={C.safe} />
        <Caption>{scene === "request-tuple" ? "The server resolves identity, ownership and assignment." : "A role name summarizes rules. The request still needs a decision."}</Caption>
      </>}

      {scene === "default-deny" && <DecisionRows />}
      {scene === "test-the-boundary" && <DecisionRows test />}

      {scene === "same-action-other-order" && <>
        <Card x={45} y={205} w={245} title="Pine worker" lines={["Authenticated", "Action: order.read"]} color={C.violet} />
        <Arrow from={[290, 255]} to={[380, 180]} color={C.safe} />
        <Arrow from={[290, 280]} to={[380, 370]} color={C.danger} />
        <Card x={380} y={120} w={240} title="Pine order 4471" lines={["Store matches", "Assignment matches"]} color={C.safe} />
        <Card x={380} y={310} w={240} title="Moss order 8802" lines={["Store differs", "No assignment"]} color={C.danger} />
        <Arrow from={[620, 180]} to={[725, 180]} color={C.safe} />
        <Wire from={[620, 370]} to={[725, 370]} color={C.danger} />
        <Card x={725} y={138} w={225} title="Allow read" color={C.safe} />
        <Card x={725} y={328} w={225} title="Deny read" color={C.danger} />
        <Caption>Authentication identifies the worker. Ownership narrows access.</Caption>
      </>}

      {scene === "enforce-at-service" && <>
        {["Web request", "Agent tool", "Background job"].map((label, i) => <g key={label}>
          <Card x={45} y={112 + i * 125} w={245} title={label} color={i === 1 ? C.violet : C.blue} />
          <Arrow from={[290, 142 + i * 125]} to={[390, 265]} />
        </g>)}
        <Card x={390} y={205} w={250} title="Trusted service" lines={["Resolve the resource", "Check current access"]} color={C.safe} />
        <Arrow from={[640, 265]} to={[725, 265]} color={C.safe} />
        <Card x={725} y={205} w={225} title="Order data" lines={["Read or change", "only after allow"]} color={C.brass} />
        <Caption>A hidden button or a prompt rule does not protect this resource.</Caption>
      </>}

      {scene === "ambient-authority" && <>
        <rect x={35} y={115} width={470} height={305} rx={18} fill="none" stroke={C.danger} strokeDasharray="8 7" />
        <Label x={270} y={98} size={18} color={C.danger}>ONE PROCESS, TWO ACCESS PATHS</Label>
        <Card x={65} y={145} w={410} title="Visible tool" lines={["Read assigned orders only"]} color={C.safe} />
        <Card x={65} y={285} w={410} title="Inherited admin credential" lines={["Broader API access still available"]} color={C.danger} />
        <Arrow from={[475, 330]} to={[690, 215]} color={C.danger} />
        <Card x={690} y={155} w={260} title="Production API" lines={["Sees admin authority", "Not the tool label"]} color={C.danger} />
        <Card x={565} y={360} w={385} title="Reduce effective access" lines={["Remove admin credential from process"]} color={C.safe} />
        <Caption>The narrow interface must match the authority actually available.</Caption>
      </>}

      {scene === "sandbox-and-policy" && <>
        <rect x={40} y={125} width={430} height={320} rx={18} fill="none" stroke={C.safe} strokeDasharray="8 7" />
        <Label x={255} y={107} size={18} color={C.safe}>ISOLATED TEST ENVIRONMENT</Label>
        <Card x={80} y={170} w={350} title="Coding agent" lines={["Sample files only", "Test identity only", "Restricted network destinations"]} color={C.safe} />
        <Arrow from={[430, 250]} to={[665, 195]} color={C.safe} />
        <Card x={665} y={140} w={285} title="Test service" lines={["Allows test operations"]} color={C.safe} />
        <Wire from={[430, 290]} to={[665, 365]} color={C.danger} />
        <Label x={550} y={358} size={19} color={C.danger} weight={650}>BLOCKED</Label>
        <Card x={665} y={315} w={285} title="Production service" lines={["No production authority"]} color={C.danger} />
        <Caption>Isolation needs configured boundaries; a label alone grants none.</Caption>
      </>}

      {scene === "narrow-over-time" && <>
        <Wire from={[100, 150]} to={[900, 150]} color={C.faint} />
        {[100, 500, 900].map((x) => <circle key={x} cx={x} cy={150} r={8} fill={C.safe} />)}
        <Label x={150} y={115} size={19}>Normal work</Label>
        <Label x={500} y={115} size={19}>Reviewed exception</Label>
        <Label x={850} y={115} size={19}>Task ends</Label>
        <Card x={45} y={205} w={270} title="Base permission" lines={["Read assigned orders", "Draft replies"]} color={C.blue} />
        <Card x={365} y={205} w={270} title="Specific extra action" lines={["Correct order 4471", "Approved end point"]} color={C.brass} />
        <Card x={685} y={205} w={270} title="Extra access removed" lines={["Base permission remains", "Verify effective access"]} color={C.safe} />
        <Label x={500} y={430} size={22} color={C.muted}>Review permissions when the job changes.</Label>
        <Caption>Observed usage informs policy; intended behavior defines what is needed.</Caption>
      </>}
    </motion.g>
  </Stage>;
}
