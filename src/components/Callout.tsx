"use client";

import { motion, useReducedMotion } from "motion/react";
import { useMemo, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { GLOSSARY, type TermId } from "@/lib/glossary";
import { parseTerms, underlineTerms } from "@/lib/terms";
import type { Scene } from "@/lessons/types";
import type { Placed } from "./placement";
import { TermChips, TermText, type TermState } from "./TermText";

const nameOf = (id: string) => GLOSSARY[id as TermId]?.term ?? id;

/** The scene text and the "more" text, following the migration rule: `note`, else legacy `line` + `callout`. */
export function sceneText(scene: Scene, fullExplanation = false) {
  if (fullExplanation) return { text: scene.line, more: scene.more ?? scene.callout };
  return scene.note ? { text: scene.note, more: scene.more } : { text: scene.line, more: scene.callout };
}

type CardProps = {
  variant: "float" | "dock";
  scene: Scene;
  index: number;
  total: number;
  expanded: boolean;
  onExpand: (open: boolean) => void;
  /** "Pointing at: <label>" row (docked with an anchor only). */
  pointingAt?: string | null;
  /** The Finished block, on the final scene. */
  footer?: ReactNode;
  /** Intermediate lessons show the complete explanation, with extra detail behind Read more. */
  fullExplanation?: boolean;
  style?: CSSProperties;
  /** Measuring copy: invisible and not focusable. */
  hidden?: boolean;
  ref?: Ref<HTMLDivElement>;
};

/** The scene's callout: eyebrow, title, short text with key terms, Read more, and Finished. */
/** Key it by scene id so Read more and term popovers reset on scene change. */
export function CalloutCard({ variant, scene, index, total, expanded, onExpand, pointingAt, footer, fullExplanation, style, hidden, ref }: CardProps) {
  const [openTerm, setOpenTerm] = useState<string | null>(null);
  const idBase = `callout-${variant}`;
  const terms: TermState = { open: openTerm, setOpen: setOpenTerm, idBase };
  const { text, more } = sceneText(scene, fullExplanation);
  const { segments, missing } = useMemo(
    () => underlineTerms(parseTerms(text), scene.terms, nameOf),
    [text, scene.terms],
  );
  const moreSegments = useMemo(() => (more ? parseTerms(more) : []), [more]);
  const moreId = `${idBase}-more`;
  const float = variant === "float";

  return (
    <motion.div
      ref={ref}
      data-callout-card={variant}
      inert={hidden}
      aria-hidden={hidden || undefined}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      style={{ ...style, visibility: hidden ? "hidden" : undefined }}
      className={
        float
          ? "absolute z-10 overflow-y-auto rounded-xl border border-(--lumo-faint) bg-(--lumo-panel) px-[18px] pt-3.5 pb-1.5 shadow-[5px_6px_0_#c0d2c7]"
          : "w-full rounded-xl border border-l-[3px] border-(--lumo-faint) border-l-(--lumo-accent) bg-(--lumo-panel) px-3.5 pt-3 pb-1.5 lg:max-w-[720px] lg:px-[18px]"
      }
    >
      {pointingAt && (
        <p className="mb-1.5 flex items-center gap-1.5 text-xs text-(--lumo-muted)">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-(--lumo-accent)" />
          Pointing at: {pointingAt}
        </p>
      )}
      <p className="text-[11px] font-semibold tracking-widest text-(--lumo-accent) uppercase">
        <span>{scene.act}</span> · Scene {index + 1} of {total}
      </p>
      {/* Visible copies only get the h2: the measuring copy is hidden from everyone. */}
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-(--lumo-ink)">{scene.title}</h2>
      <p className="mt-1.5 text-[15px] leading-normal text-(--lumo-body)">
        <TermText segments={segments} where="text" state={terms} />
      </p>
      {more && expanded && (
        <p id={moreId} className="mt-1.5 text-[15px] leading-normal text-(--lumo-body)">
          <TermText segments={moreSegments} where="more" state={terms} />
        </p>
      )}
      <TermChips ids={missing} state={terms} />
      {more && (
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={moreId}
          onClick={() => onExpand(!expanded)}
          className="min-h-9 rounded-sm text-sm font-semibold text-(--lumo-accent) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--lumo-accent)"
        >
          {expanded ? "Show less" : "Read more"} <span aria-hidden="true">{expanded ? "▴" : "▾"}</span>
        </button>
      )}
      {footer && <div className="pb-3">{footer}</div>}
      {!more && !footer && <div className="h-2" />}
    </motion.div>
  );
}

/** Dashed leader from the card to the anchor, plus the pulsing dot on the anchor. Desktop floating mode. */
export function Leader({ placed, stageW, stageH, sceneId }: { placed: Placed; stageW: number; stageH: number; sceneId: string }) {
  const reduce = useReducedMotion();
  const [x1, y1] = placed.from;
  // The dot sits 9px inside the gap, toward the card, so it doesn't cover text on tight anchors.
  const len = Math.hypot(x1 - placed.to[0], y1 - placed.to[1]) || 1;
  const nudge = Math.min(9, len);
  const x2 = placed.to[0] + ((x1 - placed.to[0]) / len) * nudge;
  const y2 = placed.to[1] + ((y1 - placed.to[1]) / len) * nudge;
  const maskId = `leader-mask-${sceneId}`;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5]">
      <svg width={stageW} height={stageH} className="absolute inset-0 overflow-visible">
        <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={0} width={stageW} height={stageH}>
          <motion.line
            key={`${sceneId}-${x1}-${y1}-${x2}-${y2}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="white"
            strokeWidth={4}
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={reduce ? { duration: 0 } : { delay: 0.65, duration: 0.3 }}
          />
        </mask>
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--lumo-accent)" strokeWidth={1.5} strokeDasharray="4 4" mask={`url(#${maskId})`} />
      </svg>
      <Dot x={x2} y={y2} size={12} delay={reduce ? 0 : 0.95} />
    </div>
  );
}

/** Docked mode: a pin at the top-center of the anchor so the reader can see what the card means. */
export function Pin({ x, y }: { x: number; y: number }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5]">
      <Dot x={x} y={y} size={16} border delay={0.45} />
    </div>
  );
}

function Dot({ x, y, size, border, delay }: { x: number; y: number; size: number; border?: boolean; delay: number }) {
  return (
    <motion.span
      key={`${x}-${y}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay, duration: 0.2 }}
      className={`lumo-pulse absolute rounded-full bg-(--lumo-accent) ${border ? "border-[3px] border-(--lumo-bg)" : ""}`}
      style={{ left: x - size / 2, top: y - size / 2, width: size, height: size }}
    />
  );
}
