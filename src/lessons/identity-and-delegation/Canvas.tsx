"use client";

import { motion } from "motion/react";
import { C, Flow, Label, Node, Stage, Wire, fade } from "@/components/canvas/kit";

function Box({ x, y, w = 250, h = 100, title, detail, tone = C.blue }: {
  x: number; y: number; w?: number; h?: number; title: string; detail: string; tone?: string;
}) {
  return <Node x={x} y={y} w={w} h={h} tone={tone}>
    <Label x={x + w / 2} y={y + h / 2 - 5} size={24} weight={600} color={C.ink}>{title}</Label>
    <Label x={x + w / 2} y={y + h / 2 + 25} size={18} color={tone}>{detail}</Label>
  </Node>;
}

function Route({ from, to, color = C.blue, stopped = false }: {
  from: [number, number]; to: [number, number]; color?: string; stopped?: boolean;
}) {
  return <>
    <Wire from={from} to={to} color={color} />
    <Flow from={from} to={to} color={color} count={2} duration={2.7} />
    {stopped && <path d={`M ${to[0] - 9} ${to[1] - 9} l 18 18 M ${to[0] + 9} ${to[1] - 9} l -18 18`} stroke={C.danger} strokeWidth={4} />}
  </>;
}

function Heading({ children }: { children: string }) {
  return <Label x={500} y={58} size={27} weight={600} color={C.ink}>{children}</Label>;
}

export function Canvas({ scene }: { scene: string }) {
  return <Stage label={`Diagram for scene: ${scene}`}>
    <motion.g key={scene} {...fade}>
      {scene === "identity-and-delegation" && <>
        <Heading>A service acts for a person</Heading>
        <Box x={40} y={115} w={260} title="Alice" detail="whose order and authority?" tone={C.violet} />
        <Box x={40} y={340} w={260} title="Support service" detail="which software is acting?" />
        <Route from={[300, 165]} to={[400, 235]} color={C.violet} />
        <Route from={[300, 390]} to={[400, 305]} />
        <Node x={400} y={180} w={250} h={190} tone={C.safe}>
          <Label x={525} y={225} size={24} weight={600} color={C.ink}>Delegated task</Label>
          <Label x={525} y={270} size={21}>read order 42</Label>
          <Label x={525} y={306} size={20}>for Alice</Label>
          <Label x={525} y={342} size={20}>by support-prod</Label>
        </Node>
        <Route from={[650, 275]} to={[750, 275]} color={C.safe} />
        <Box x={750} y={225} w={210} title="Orders API" detail="checks both sides" tone={C.safe} />
        <Label x={500} y={500} size={23}>Service identity alone does not establish the customer’s authority.</Label>
      </>}

      {scene === "two-principals" && <>
        <Heading>Independent identities and lifecycles</Heading>
        <rect x={40} y={101} width={430} height={374} rx={18} fill={C.violet} opacity={0.07} />
        <rect x={530} y={101} width={430} height={374} rx={18} fill={C.blue} opacity={0.07} />
        <Label x={255} y={143} size={22} color={C.violet} weight={600}>USER PRINCIPAL</Label>
        <Label x={745} y={143} size={22} color={C.blue} weight={600}>WORKLOAD PRINCIPAL</Label>
        <Box x={100} y={175} w={310} title="Alice" detail="authenticated customer" tone={C.violet} />
        <Box x={590} y={175} w={310} title="support-prod" detail="verified running service" />
        <Route from={[255, 275]} to={[255, 330]} color={C.violet} />
        <Route from={[745, 275]} to={[745, 330]} />
        <Box x={100} y={330} w={310} title="User session" detail="ends with its own rules" tone={C.violet} />
        <Box x={590} y={330} w={310} title="Workload credential" detail="rotates with its own rules" />
        <Label x={500} y={517} size={22}>Alice signing out should not change who the support service is.</Label>
      </>}

      {scene === "authentication-authorization" && <>
        <Heading>Recognized does not mean permitted</Heading>
        <Box x={40} y={205} w={250} title="Alice + support" detail="identities authenticated" tone={C.safe} />
        <Route from={[290, 255]} to={[390, 255]} color={C.safe} />
        <Node x={390} y={155} w={260} h={200} tone={C.blue}>
          <Label x={520} y={197} size={24} weight={600}>Authorization</Label>
          <Label x={520} y={243} size={21}>whose order?</Label>
          <Label x={520} y={281} size={21}>which operation?</Label>
          <Label x={520} y={322} size={19} color={C.blue}>each request</Label>
        </Node>
        <Route from={[650, 215]} to={[750, 165]} color={C.safe} />
        <Box x={750} y={115} w={210} title="Order 42" detail="Alice · allow read" tone={C.safe} />
        <Route from={[650, 295]} to={[715, 365]} color={C.danger} stopped />
        <Box x={750} y={315} w={210} title="Order 99" detail="Bob · deny read" tone={C.danger} />
        <Label x={500} y={500} size={23}>The same authenticated caller receives different resource decisions.</Label>
      </>}

      {scene === "verified-context" && <>
        <Heading>Trusted context binds the identity</Heading>
        <Box x={40} y={120} w={300} title="Model proposes" detail="order_id: 42" />
        <Box x={40} y={340} w={300} title="Caller claims" detail="customer_id: Bob" tone={C.danger} />
        <Node x={430} y={155} w={270} h={245} tone={C.safe}>
          <Label x={565} y={197} size={25} weight={600}>Server tool wrapper</Label>
          <Label x={565} y={244} size={19}>verified session</Label>
          <Label x={565} y={274} size={24} color={C.violet} weight={600}>Alice</Label>
          <Label x={565} y={319} size={19}>verified workload</Label>
          <Label x={565} y={350} size={24} color={C.blue} weight={600}>support-prod</Label>
        </Node>
        <Route from={[340, 170]} to={[430, 220]} />
        <Route from={[340, 390]} to={[395, 346]} color={C.danger} stopped />
        <Route from={[700, 275]} to={[770, 275]} color={C.safe} />
        <Box x={770} y={225} w={190} title="Orders call" detail="bound to Alice" tone={C.safe} />
        <Label x={500} y={504} size={23}>Task arguments cannot overwrite the authenticated principal.</Label>
      </>}

      {scene === "permission-intersection" && <>
        <Heading>Only the shared permission survives</Heading>
        <motion.circle cx={365} cy={243} r={155} fill={C.violet} fillOpacity={0.1} stroke={C.violet} strokeWidth={2} initial={{ scale: 0.96 }} animate={{ scale: 1 }} />
        <motion.circle cx={635} cy={243} r={155} fill={C.blue} fillOpacity={0.1} stroke={C.blue} strokeWidth={2} initial={{ scale: 0.96 }} animate={{ scale: 1 }} transition={{ delay: 0.2 }} />
        <motion.circle cx={500} cy={360} r={155} fill={C.safe} fillOpacity={0.1} stroke={C.safe} strokeWidth={2} initial={{ scale: 0.96 }} animate={{ scale: 1 }} transition={{ delay: 0.4 }} />
        <Label x={335} y={179} size={25} color={C.violet} weight={600}>Alice</Label>
        <Label x={322} y={214} size={19} color={C.violet}>her own order 42</Label>
        <Label x={665} y={179} size={25} color={C.blue} weight={600}>Support</Label>
        <Label x={678} y={214} size={19} color={C.blue}>read operations only</Label>
        <Node x={385} y={265} w={230} h={81} tone={C.safe}>
          <Label x={500} y={297} size={22} weight={600} color={C.safe}>Read order 42</Label>
          <Label x={500} y={326} size={18} color={C.safe}>permitted</Label>
        </Node>
        <Label x={500} y={419} size={25} color={C.safe} weight={600}>Approved task</Label>
        <Label x={500} y={453} size={20} color={C.safe}>delivery status of order 42</Label>
        <Label x={150} y={458} size={19} color={C.danger}>No refunds</Label>
        <Label x={850} y={458} size={19} color={C.danger}>No Bob data</Label>
      </>}

      {scene === "carry-the-delegation" && <>
        <Heading>Each receiving service needs verified context</Heading>
        <Box x={40} y={115} w={245} title="Support server" detail="Alice + support-prod" />
        <Box x={375} y={115} w={250} title="Trusted issuer" detail="limits the delegation" tone={C.violet} />
        <Box x={725} y={115} w={235} title="Orders API" detail="validates + authorizes" tone={C.safe} />
        <Route from={[285, 165]} to={[375, 165]} />
        <Route from={[625, 165]} to={[725, 165]} color={C.safe} />
        <Route from={[500, 215]} to={[500, 285]} color={C.violet} />
        <Node x={245} y={285} w={510} h={182} tone={C.violet}>
          <Label x={500} y={324} size={25} weight={600}>Bounded delegation</Label>
          <Label x={275} y={364} size={21} anchor="start">Subject: Alice</Label>
          <Label x={275} y={402} size={21} anchor="start">Actor: support-prod</Label>
          <Label x={500} y={442} size={19} color={C.violet}>Orders API · read task · limited lifetime</Label>
        </Node>
        <Label x={500} y={519} size={21}>Token exchange is one supported pattern, not a universal provider feature.</Label>
      </>}

      {scene === "audit-actor-and-subject" && <>
        <Heading>Attribute the action without recording the credential</Heading>
        <Box x={40} y={208} w={265} title="Orders decision" detail="allow Alice's order read" tone={C.safe} />
        <Route from={[305, 258]} to={[430, 258]} color={C.safe} />
        <Node x={430} y={107} w={530} h={329} tone={C.safe}>
          <Label x={460} y={149} anchor="start" size={24} weight={600}>Audit event · request 8f21</Label>
          {[
            ["actor", "support-prod"], ["subject", "customer-17"], ["action", "order.read"],
            ["resource", "order-42"], ["decision", "allow"],
          ].map(([name, value], i) => <g key={name}>
            <Label x={460} y={199 + i * 44} anchor="start" size={20} color={C.muted}>{name}</Label>
            <Label x={635} y={199 + i * 44} anchor="start" size={22} color={name === "decision" ? C.safe : C.ink} weight={600}>{value}</Label>
          </g>)}
        </Node>
        <Label x={500} y={502} size={23} color={C.danger}>No access tokens, session secrets or full chat transcript.</Label>
      </>}

      {scene === "end-the-delegation" && <>
        <Heading>Ending one identity does not end every session</Heading>
        <Box x={40} y={105} w={285} title="Task revoked" detail="or workload disabled" tone={C.danger} />
        <Route from={[325, 155]} to={[570, 155]} color={C.danger} stopped />
        <Box x={650} y={105} w={310} title="New delegation" detail="blocked where enforced" tone={C.danger} />
        <Box x={40} y={315} w={285} title="Previously issued" detail="session or queued task" tone={C.brass} />
        <Route from={[325, 365]} to={[425, 365]} color={C.brass} />
        <Box x={425} y={295} w={260} h={140} title="Receiver checks" detail="current authority + expiry" />
        <Route from={[685, 365]} to={[745, 365]} color={C.danger} stopped />
        <Box x={785} y={315} w={175} title="Denied" detail="when enforced" tone={C.danger} />
        <Label x={500} y={507} size={22}>Recheck queued work at execution; verify downstream revocation behavior.</Label>
      </>}

      {scene === "delegation-experiment" && <>
        <Heading>Change one boundary; watch the decision change</Heading>
        {[
          { y: 115, action: "Read Alice's order 42", boundary: "owner + service + task match", result: "Allow", tone: C.safe },
          { y: 215, action: "Read Bob's order 99", boundary: "customer ownership differs", result: "Deny", tone: C.danger },
          { y: 315, action: "Refund Alice's order 42", boundary: "read-only service + task", result: "Deny", tone: C.danger },
          { y: 415, action: "Run after task revocation", boundary: "authority no longer active", result: "Deny", tone: C.danger },
        ].map((row, i) => <motion.g key={row.action} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.25 }}>
          <Box x={40} y={row.y} w={450} h={80} title={row.action} detail={row.boundary} tone={row.tone} />
          <Route from={[490, row.y + 40]} to={[735, row.y + 40]} color={row.tone} />
          <Box x={735} y={row.y} w={225} h={80} title={row.result} detail="fake Orders API" tone={row.tone} />
        </motion.g>)}
      </>}
    </motion.g>
  </Stage>;
}
