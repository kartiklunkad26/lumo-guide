"use client";

import { motion } from "motion/react";
import { C, Flow, Label, Node, Stage, Wire, fade } from "@/components/canvas/kit";

function Box({ x, y, w = 230, h = 100, title, detail, tone = C.blue }: {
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
    <Flow from={from} to={to} color={color} count={2} duration={2.6} />
    {stopped && <g stroke={C.danger} strokeWidth={4}>
      <path d={`M ${to[0] - 9} ${to[1] - 9} l 18 18 M ${to[0] + 9} ${to[1] - 9} l -18 18`} />
    </g>}
  </>;
}

function Heading({ children }: { children: string }) {
  return <Label x={500} y={58} size={27} weight={600} color={C.ink}>{children}</Label>;
}

function Timeline({ outage = false }: { outage?: boolean }) {
  const times = [{ x: 240, text: "10:00" }, { x: 520, text: "10:12" }, { x: 650, text: "10:15" }, { x: 910, text: "10:27" }];
  return <>
    <Heading>{outage ? "No replacement arrives" : "New token, independent deadline"}</Heading>
    <line x1={225} y1={135} x2={925} y2={135} stroke={C.faint} strokeWidth={2} />
    {times.map(t => <g key={t.text}>
      <line x1={t.x} y1={126} x2={t.x} y2={420} stroke={C.faint} strokeDasharray="4 7" />
      <Label x={t.x} y={113} size={20}>{t.text}</Label>
    </g>)}
    <Label x={45} y={209} anchor="start" size={23} weight={600}>Token A</Label>
    <motion.rect x={240} y={175} height={57} rx={10} fill={C.blue} initial={{ width: 0 }} animate={{ width: 410 }} transition={{ duration: 0.9 }} />
    <Label x={440} y={211} size={20} color="white">original lifetime</Label>
    <Label x={780} y={211} size={20} color={C.danger}>A is expired</Label>
    {outage ? <>
      <Label x={45} y={310} anchor="start" size={23} weight={600}>Renewal</Label>
      <Box x={420} y={266} w={200} h={78} title="Unavailable" detail="no token B" tone={C.danger} />
      <Route from={[650, 306]} to={[810, 306]} color={C.danger} stopped />
      <Label x={810} y={356} size={19} color={C.danger}>protected calls stop</Label>
      <Label x={500} y={478} size={24} weight={600}>Keep public help available; do not bypass expiry.</Label>
    </> : <>
      <Label x={45} y={309} anchor="start" size={23} weight={600}>Token B</Label>
      <motion.rect x={520} y={275} height={57} rx={10} fill={C.safe} initial={{ width: 0 }} animate={{ width: 390 }} transition={{ duration: 0.9, delay: 0.4 }} />
      <Label x={715} y={311} size={20} color="white">replacement lifetime</Label>
      <Label x={45} y={409} anchor="start" size={22} weight={600}>App uses</Label>
      <Label x={375} y={409} size={23} color={C.blue}>A</Label>
      <Route from={[430, 401]} to={[580, 401]} color={C.safe} />
      <Label x={715} y={409} size={23} color={C.safe}>B</Label>
      <Label x={500} y={491} size={23} weight={600}>A copied token A still expires at 10:15.</Label>
    </>}
  </>;
}

export function Canvas({ scene }: { scene: string }) {
  return <Stage label={`Diagram for scene: ${scene}`}>
    <motion.g key={scene} {...fade}>
      {scene === "lifecycle" && <>
        <Heading>Access has a beginning and an end</Heading>
        {[
          { x: 40, title: "Issue", detail: "prove the workload", tone: C.blue },
          { x: 280, title: "Use", detail: "one intended service", tone: C.blue },
          { x: 520, title: "Replace", detail: "obtain a fresh token", tone: C.safe },
          { x: 760, title: "End", detail: "expiry or denial", tone: C.danger },
        ].map((item, i) => <g key={item.title}>
          <Label x={item.x + 100} y={151} size={23} color={item.tone} weight={600}>{i + 1}</Label>
          <Box {...item} y={178} w={200} h={120} />
          {i < 3 && <Route from={[item.x + 200, 238]} to={[item.x + 240, 238]} />}
        </g>)}
        <path d="M 620 298 V 377 H 380 V 298" fill="none" stroke={C.safe} strokeWidth={3} />
        <Flow from={[620, 377]} to={[380, 377]} color={C.safe} count={2} duration={2.8} />
        <Label x={500} y={420} size={22} color={C.safe}>The service continues with a new credential.</Label>
        <Label x={500} y={491} size={22}>The old credential does not live forever.</Label>
      </>}

      {scene === "trusted-issuance" && <>
        <Heading>A matching name is not enough</Heading>
        <Box x={40} y={125} w={260} title="Support · production" detail="verified platform evidence" tone={C.safe} />
        <Box x={40} y={330} w={260} title="Support · preview" detail="different environment" tone={C.danger} />
        <Node x={400} y={174} w={245} h={188} tone={C.blue}>
          <Label x={522} y={216} size={25} color={C.ink} weight={600}>Trusted issuer</Label>
          <Label x={522} y={262} size={20}>store + support</Label>
          <Label x={522} y={299} size={20}>production only</Label>
          <Label x={522} y={337} size={19} color={C.safe}>evidence matches</Label>
        </Node>
        <Route from={[300, 175]} to={[400, 225]} color={C.safe} />
        <Route from={[300, 380]} to={[365, 324]} color={C.danger} stopped />
        <Route from={[645, 268]} to={[750, 268]} color={C.safe} />
        <Box x={750} y={218} w={210} title="Orders token" detail="limited access" tone={C.safe} />
        <Label x={500} y={499} size={23}>Preview cannot obtain the production credential.</Label>
      </>}

      {scene === "credential-boundaries" && <>
        <Heading>Three independent boundaries</Heading>
        <Node x={40} y={124} w={315} h={300} tone={C.blue}>
          <Label x={197} y={164} size={25} color={C.ink} weight={600}>Access token</Label>
          <Label x={65} y={222} size={18} anchor="start">AUDIENCE</Label>
          <Label x={65} y={250} size={24} weight={600} anchor="start">Orders API</Label>
          <Label x={65} y={294} size={18} anchor="start">SCOPE</Label>
          <Label x={65} y={323} size={24} weight={600} anchor="start">orders:read</Label>
          <Label x={65} y={367} size={18} anchor="start">EXPIRES</Label>
          <Label x={65} y={396} size={24} weight={600} anchor="start">10:15</Label>
        </Node>
        <Route from={[355, 205]} to={[690, 205]} color={C.safe} />
        <Box x={690} y={155} w={270} title="Orders API" detail="check owner + action" tone={C.safe} />
        <Label x={520} y={178} size={19} color={C.safe}>intended recipient</Label>
        <Route from={[355, 355]} to={[650, 355]} color={C.danger} stopped />
        <Box x={690} y={305} w={270} title="Billing API" detail="wrong audience" tone={C.danger} />
        <Label x={500} y={494} size={23}>A valid token is not permission to call every service.</Label>
      </>}

      {scene === "safe-delivery" && <>
        <Heading>The credential stays on its service path</Heading>
        <Box x={40} y={132} w={220} title="Issuer" detail="credential provider" />
        <Box x={365} y={132} w={270} title="Support server" detail="uses token for Orders" tone={C.safe} />
        <Box x={745} y={132} w={215} title="Orders API" detail="returns order data" tone={C.safe} />
        <Route from={[260, 182]} to={[365, 182]} />
        <Route from={[635, 182]} to={[745, 182]} color={C.safe} />
        {[
          { x: 40, title: "Browser" }, { x: 365, title: "Model prompt" }, { x: 690, title: "Logs" },
        ].map(({ x, title }) => <g key={title}>
          <Route from={[500, 232]} to={[x + 135, 322]} color={C.danger} stopped />
          <Box x={x} y={357} w={270} h={90} title={title} detail="no service credential" tone={C.danger} />
        </g>)}
        <Label x={500} y={508} size={23}>Return the answer, not the authority used to obtain it.</Label>
      </>}

      {scene === "refresh-and-expiry" && <Timeline />}
      {scene === "issuer-unavailable" && <Timeline outage />}

      {scene === "rotation-overlap" && <>
        <Heading>Planned rotation of a conventional API key</Heading>
        <Label x={95} y={151} size={22} anchor="start" weight={600}>Old key</Label>
        <Label x={95} y={270} size={22} anchor="start" weight={600}>New key</Label>
        <rect x={245} y={119} width={430} height={58} rx={10} fill={C.brass} />
        <Label x={445} y={156} size={21} color="white">still accepted</Label>
        <rect x={470} y={239} width={435} height={58} rx={10} fill={C.safe} />
        <Label x={690} y={276} size={21} color="white">ready for use</Label>
        <rect x={470} y={91} width={205} height={237} rx={12} fill="none" stroke={C.brass} strokeWidth={3} strokeDasharray="7 5" />
        <Label x={573} y={365} size={24} weight={600} color={C.brass}>overlap</Label>
        <line x1={675} y1={99} x2={675} y2={310} stroke={C.danger} strokeWidth={3} />
        <Label x={788} y={156} size={20} color={C.danger}>old key ends</Label>
        <Box x={70} y={407} w={390} h={94} title="Planned change" detail="migrate, then end the old key" tone={C.safe} />
        <Box x={540} y={407} w={390} h={94} title="Suspected compromise" detail="old copies work during overlap" tone={C.danger} />
      </>}

      {scene === "stop-existing-access" && <>
        <Heading>Two separate places to stop access</Heading>
        <Box x={40} y={115} w={260} title="Identity provider" detail="support disabled" tone={C.danger} />
        <Route from={[300, 165]} to={[580, 165]} color={C.danger} stopped />
        <Box x={640} y={115} w={320} title="New credential" detail="issuance is denied" tone={C.danger} />
        <Box x={40} y={320} w={260} title="Existing session" detail="issued before disablement" tone={C.brass} />
        <Route from={[300, 370]} to={[430, 370]} color={C.brass} />
        <Box x={430} y={300} w={240} h={140} title="Orders API" detail="checks current access" />
        <Route from={[670, 370]} to={[735, 370]} color={C.danger} stopped />
        <Box x={770} y={320} w={190} title="Deny" detail="provider control" tone={C.danger} />
        <Label x={500} y={503} size={22}>An old session may survive until downstream denial or expiry.</Label>
      </>}

      {scene === "lifecycle-experiment" && <>
        <Heading>One local fake service, four observable outcomes</Heading>
        {[
          { y: 115, input: "Token A · 10:14", detail: "right audience + permission", result: "Allowed", tone: C.safe },
          { y: 215, input: "Token A · 10:16", detail: "same token, clock advanced", result: "Expired", tone: C.danger },
          { y: 315, input: "Token B · 10:16", detail: "replacement is valid", result: "Allowed", tone: C.safe },
          { y: 415, input: "Existing session", detail: "downstream denial enabled", result: "Denied", tone: C.danger },
        ].map((row, i) => <motion.g key={row.input} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.25 }}>
          <Box x={40} y={row.y} w={390} h={78} title={row.input} detail={row.detail} tone={row.tone} />
          <Route from={[430, row.y + 39]} to={[700, row.y + 39]} color={row.tone} />
          <Box x={700} y={row.y} w={260} h={78} title={row.result} detail="fake Orders response" tone={row.tone} />
        </motion.g>)}
      </>}
    </motion.g>
  </Stage>;
}
