"use client";

// Shared drawing pieces for lesson diagrams. Every canvas uses a 1000 x 560 viewBox.

import { AnimatePresence, animate, motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

export const C = {
  ink: "#1a2527",
  muted: "#415b55",
  faint: "#809e92",
  panel: "#fcfcf4",
  panel2: "#d7e6dd",
  brass: "#925508",
  danger: "#b52e29",
  safe: "#08654c",
  blue: "#225f96",
  violet: "#704199",
};

export const MONO = "var(--font-geist-mono)";

export const fade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.5 },
};

export const overlayMotion = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.45 },
};

/** The diagram frame. `dim` blurs the SVG so an HTML overlay can sit on top. */
export function Stage({
  label,
  dim = false,
  overlay,
  children,
}: {
  label: string;
  dim?: boolean;
  overlay?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="relative grid w-full grid-cols-1 before:col-start-1 before:row-start-1 before:aspect-[1000/560] before:w-full before:self-start overflow-hidden rounded-2xl bg-[#e6efe7] ring-1 ring-(--lumo-faint)">
      <motion.svg
        viewBox="0 0 1000 560"
        className="absolute inset-0 h-full w-full"
        animate={{ opacity: dim ? 0.18 : 1, filter: dim ? "blur(2px)" : "blur(0px)" }}
        transition={{ duration: 0.6 }}
        role="img"
        aria-label={label}
      >
        {children}
      </motion.svg>
      <AnimatePresence mode="wait">{overlay}</AnimatePresence>
    </div>
  );
}

/** A labelled box. `tone` colors the border to show state. */
export function Node({
  x,
  y,
  w,
  h,
  title,
  sub,
  tone,
  titleSize = 15,
  align = "center",
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title?: string;
  sub?: string;
  tone?: string;
  titleSize?: number;
  align?: "center" | "left";
  children?: ReactNode;
}) {
  const tx = align === "center" ? x + w / 2 : x + 16;
  const anchor = align === "center" ? "middle" : "start";
  const titleY = sub ? y + h / 2 - 3 : y + h / 2 + titleSize / 3;
  return (
    <g>
      <motion.rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx={12}
        fill={C.panel}
        initial={false}
        animate={{ stroke: tone ?? C.faint, strokeWidth: tone ? 2 : 1 }}
        transition={{ duration: 0.4 }}
      />
      {title && (
        <text x={tx} y={titleY} textAnchor={anchor} fill={C.ink} fontSize={titleSize} fontWeight={600}>
          {title}
        </text>
      )}
      {sub && (
        <text x={tx} y={y + h / 2 + 16} textAnchor={anchor} fill={C.muted} fontSize={12}>
          {sub}
        </text>
      )}
      {children}
    </g>
  );
}

/** Text that fades in after `delay` seconds. */
export function Label({
  x,
  y,
  children,
  color = C.muted,
  size = 12,
  anchor = "middle",
  weight = 400,
  delay = 0,
  mono = false,
}: {
  x: number;
  y: number;
  children: ReactNode;
  color?: string;
  size?: number;
  anchor?: "start" | "middle" | "end";
  weight?: number;
  delay?: number;
  mono?: boolean;
}) {
  return (
    <motion.text
      x={x}
      y={y}
      textAnchor={anchor}
      fill={color}
      fontSize={size}
      fontWeight={weight}
      fontFamily={mono ? MONO : undefined}
      style={mono ? { whiteSpace: "pre" } : undefined}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay, duration: 0.4 }}
    >
      {children}
    </motion.text>
  );
}

/** Dots travelling from one point to another, like requests on a wire. */
export function Flow({
  from,
  to,
  color = C.blue,
  count = 3,
  duration = 1.8,
  delay = 0,
  repeat = true,
  r = 5,
}: {
  from: [number, number];
  to: [number, number];
  color?: string;
  count?: number;
  duration?: number;
  delay?: number;
  repeat?: boolean;
  r?: number;
}) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => (
        <motion.circle
          key={i}
          r={r}
          fill={color}
          initial={{ cx: from[0], cy: from[1], opacity: 0 }}
          animate={{ cx: [from[0], to[0]], cy: [from[1], to[1]], opacity: [0, 1, 1, 0] }}
          transition={{
            duration,
            delay: delay + (i * duration) / count,
            ease: "linear",
            repeat: repeat ? Infinity : 0,
          }}
        />
      ))}
    </>
  );
}

/** A dashed connector line. */
export function Wire({ from, to, color = C.faint }: { from: [number, number]; to: [number, number]; color?: string }) {
  return (
    <motion.line
      x1={from[0]}
      y1={from[1]}
      x2={to[0]}
      y2={to[1]}
      strokeWidth={2}
      strokeDasharray="6 6"
      initial={false}
      animate={{ stroke: color }}
      transition={{ duration: 0.4 }}
    />
  );
}

/** A counter that animates toward `value`, turning red above `dangerAbove`. */
export function Meter({
  x,
  y,
  label,
  value,
  unit,
  prefix = "$",
  dangerAbove,
  w = 210,
}: {
  x: number;
  y: number;
  label: string;
  value: number;
  unit?: string;
  prefix?: string;
  dangerAbove: number;
  w?: number;
}) {
  const [shown, setShown] = useState(value);
  useEffect(() => {
    const controls = animate(shown, value, {
      duration: value > shown ? 3 : 0.8,
      delay: value > shown ? 0.8 : 0,
      ease: "easeIn",
      onUpdate: (v) => setShown(v),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  const danger = shown > dangerAbove;
  return (
    <g>
      <rect x={x} y={y} width={w} height={74} rx={12} fill={C.panel} stroke={danger ? C.danger : C.faint} />
      <text x={x + 18} y={y + 24} fill={C.muted} fontSize={12}>
        {label}
      </text>
      <text x={x + 18} y={y + 58} fill={danger ? C.danger : C.safe} fontSize={26} fontWeight={700} fontFamily={MONO}>
        {prefix}
        {Math.round(shown).toLocaleString("en-US")}
      </text>
      {unit && (
        <text x={x + w - 14} y={y + 58} textAnchor="end" fill={C.muted} fontSize={12}>
          {unit}
        </text>
      )}
    </g>
  );
}

export function KeyIcon({ x, y, scale = 1, color = C.brass }: { x: number; y: number; scale?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <circle cx={-18} cy={0} r={11} fill="none" stroke={color} strokeWidth={5} />
      <rect x={-8} y={-3} width={32} height={6} rx={2} fill={color} />
      <rect x={14} y={2} width={5} height={9} fill={color} />
      <rect x={21} y={2} width={4} height={6} fill={color} />
    </g>
  );
}

/** An ID badge: the visual for a signed identity or a short-lived pass. */
export function Badge({ x, y, color, scale = 1 }: { x: number; y: number; color: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x={-22} y={-15} width={44} height={30} rx={6} fill={C.panel2} stroke={color} strokeWidth={2} />
      <circle cx={-9} cy={-2} r={5} fill={color} />
      <rect x={0} y={-6} width={14} height={3} rx={1.5} fill={color} />
      <rect x={0} y={1} width={10} height={3} rx={1.5} fill={color} />
    </g>
  );
}

export function Person({ x, y, color = C.danger, label }: { x: number; y: number; color?: string; label?: string }) {
  return (
    <g>
      <circle cx={x} cy={y - 22} r={14} fill={C.panel2} stroke={color} strokeWidth={2} />
      <path d={`M ${x - 24} ${y + 22} Q ${x} ${y - 14} ${x + 24} ${y + 22} Z`} fill={C.panel2} stroke={color} strokeWidth={2} />
      {label && (
        <text x={x} y={y + 42} textAnchor="middle" fill={color} fontSize={12}>
          {label}
        </text>
      )}
    </g>
  );
}

/** A small robot head: the visual for an AI agent. */
export function AgentIcon({ x, y, color = C.violet, scale = 1 }: { x: number; y: number; color?: string; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <line x1={0} y1={-26} x2={0} y2={-18} stroke={color} strokeWidth={2} />
      <circle cx={0} cy={-28} r={3} fill={color} />
      <rect x={-18} y={-18} width={36} height={28} rx={8} fill={C.panel2} stroke={color} strokeWidth={2} />
      <circle cx={-7} cy={-5} r={3.5} fill={color} />
      <circle cx={7} cy={-5} r={3.5} fill={color} />
      <rect x={-7} y={3} width={14} height={2.5} rx={1.25} fill={color} />
    </g>
  );
}

export function Countdown({ from, to, duration, delay }: { from: number; to: number; duration: number; delay: number }) {
  const [t, setT] = useState(from);
  useEffect(() => {
    const c = animate(from, to, { duration, delay, ease: "linear", onUpdate: setT });
    return () => c.stop();
  }, [from, to, duration, delay]);
  const secs = Math.max(0, Math.round(t));
  const mm = String(Math.floor(secs / 60)).padStart(2, "0");
  const ss = String(secs % 60).padStart(2, "0");
  return <tspan fill={secs === 0 ? C.danger : C.safe}>{secs === 0 ? "EXPIRED" : `expires in ${mm}:${ss}`}</tspan>;
}

/* ---------- HTML overlays (pass as Stage `overlay`, with a key) ---------- */

type AlertProps = { meta: string; title: string; body: ReactNode; foot?: string; /** Callout anchor id for the card. */ anchor?: string };

export function AlertOverlay({ meta, title, body, foot, anchor }: AlertProps) {
  return (
    <motion.div {...overlayMotion} className="relative col-start-1 row-start-1 min-w-0 grid place-items-center">
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: [0.9, 1.03, 1] }}
        transition={{ duration: 0.6, delay: 0.3 }}
        data-anchor={anchor}
        className="w-[min(440px,82%)] rounded-xl bg-(--lumo-panel) p-5 shadow-[6px_7px_0_#c0d2c7] ring-1 ring-red-400/50"
      >
        <div className="flex items-center gap-2 text-xs text-(--lumo-muted)">
          <span className="inline-block h-2 w-2 rounded-full bg-(--lumo-danger)" />
          {meta}
        </div>
        <p className="mt-2 text-lg font-semibold text-(--lumo-ink)">{title}</p>
        <p className="mt-1 text-(--lumo-body)">{body}</p>
        {foot && <p className="mt-1 text-sm text-(--lumo-muted)">{foot}</p>}
      </motion.div>
    </motion.div>
  );
}

/**
 * Scene-1 opening: the concept first (term, one-sentence definition, OWASP tag), then
 * the example alert slides in below it after a beat. Sized down on small screens so
 * both fit inside the 1000 x 560 stage.
 */
export function ConceptOverlay({
  term,
  definition,
  tag,
  exampleLabel = "Example",
  example,
  anchor,
}: {
  /** Callout anchor id for the term card. */
  anchor?: string;
  term: string;
  definition: string;
  tag: string;
  exampleLabel?: string;
  example: AlertProps;
}) {
  return (
    <motion.div
      {...overlayMotion}
      className="relative col-start-1 row-start-1 min-w-0 flex flex-col items-center justify-center gap-1.5 p-2 sm:gap-4 sm:p-6"
    >
      <div data-anchor={anchor} className="w-full max-w-xl rounded-2xl bg-(--lumo-panel) px-3 py-1.5 shadow-[6px_7px_0_#c0d2c7] ring-1 ring-[#a8b8a9] sm:px-5 sm:py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p className="text-base font-semibold text-(--lumo-ink) sm:text-2xl tracking-tight">{term}</p>
          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-medium text-amber-900 ring-1 ring-amber-300/30 sm:text-xs">
            {tag}
          </span>
        </div>
        <p className="mt-1.5 hidden text-base leading-snug text-(--lumo-body) sm:block">{definition}</p>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 0.5 }}
        className="w-full max-w-md rounded-2xl bg-(--lumo-panel) px-3 py-1.5 shadow-[6px_7px_0_#c0d2c7] ring-1 ring-red-400/50 sm:rounded-xl sm:p-5"
      >
        <div className="flex items-center gap-2 text-[10px] text-(--lumo-muted) sm:text-xs">
          <span className="rounded bg-(--lumo-panel-2) px-1.5 py-0.5 font-semibold uppercase tracking-wider text-(--lumo-body)">
            {exampleLabel}
          </span>
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-(--lumo-danger)" />
          <span className="truncate">{example.meta}</span>
        </div>
        <p className="mt-1 text-sm font-semibold text-(--lumo-ink) sm:mt-2 sm:text-lg">{example.title}</p>
        <p className="text-xs text-(--lumo-body) sm:mt-1 sm:text-base">{example.body}</p>
        {example.foot && <p className="mt-0.5 text-[11px] text-(--lumo-muted) sm:mt-1 sm:text-sm">{example.foot}</p>}
      </motion.div>
    </motion.div>
  );
}

export function StepsOverlay({ steps }: { steps: [string, string][] }) {
  return (
    <motion.div {...overlayMotion} className="relative col-start-1 row-start-1 min-w-0 grid place-items-center p-4 sm:p-6">
      <ol className="w-full max-w-2xl space-y-2 sm:space-y-3">
        {steps.map(([title, body], i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.3 }}
            className="flex gap-3 rounded-xl bg-(--lumo-panel) p-3 ring-1 ring-(--lumo-faint) sm:gap-4 sm:p-4"
          >
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-sm font-semibold text-(--lumo-safe)">
              {i + 1}
            </span>
            <div>
              <p className="text-sm font-semibold text-(--lumo-ink) sm:text-base">{title}</p>
              <p className="text-xs text-(--lumo-muted) sm:text-sm">{body}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </motion.div>
  );
}

export function TableOverlay({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <motion.div {...overlayMotion} className="relative col-start-1 row-start-1 min-w-0 grid place-items-center p-4 sm:p-6">
      <table className="w-full max-w-3xl [overflow-wrap:anywhere] text-left text-xs sm:text-sm">
        <thead>
          <tr className="text-(--lumo-muted)">
            {head.map((h, i) => (
              <th key={h || i} className={`py-2 pr-4 font-semibold ${i === 0 ? "text-(--lumo-muted)" : i === head.length - 1 ? "text-(--lumo-safe)" : "text-amber-900"}`}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <motion.tr
              key={r[0]}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + i * 0.2 }}
              className="border-t border-(--lumo-faint)"
            >
              {r.map((c, j) => (
                <td key={j} className={`py-2.5 pr-4 ${j === 0 ? "text-(--lumo-body)" : "text-(--lumo-ink)"}`}>
                  {c}
                </td>
              ))}
            </motion.tr>
          ))}
        </tbody>
      </table>
    </motion.div>
  );
}

/* ---------- Callout anchors ---------- */

/**
 * Marks a diagram element the scene's callout can point at. Coordinates are stage viewBox units
 * (1000 x 560), declared rather than measured, so animation doesn't move the target. Inside a
 * transformed group, add the group's offset yourself: the lookup reads these attributes as-is.
 * HTML overlays (ConceptOverlay, AlertOverlay) take an `anchor` prop instead; those scenes always dock.
 */
export function Anchor({
  id,
  x,
  y,
  w,
  h,
  children,
}: {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  children?: ReactNode;
}) {
  return (
    <g>
      {children}
      <rect data-anchor={id} x={x} y={y} width={w} height={h} fill="none" pointerEvents="none" />
    </g>
  );
}
