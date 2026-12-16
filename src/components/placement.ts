// Where the scene callout sits on the stage. Pure math in stage pixels, so it can be unit tested.

export type Rect = { x: number; y: number; w: number; h: number };
export type Side = "right" | "left" | "bottom" | "top";
export type Placed = { side: Side; card: Rect; from: [number, number]; to: [number, number] };

const GAP = 28; // card distance from the anchor
const MARGIN = 12; // card distance from the stage edge
const CLEAR = 8; // the card may not come within this of the anchor

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

/** Floating card width: clamp(280px, 28% of the stage, 360px). */
export const cardWidth = (stageW: number) => clamp(stageW * 0.28, 280, 360);

function candidate(side: Side, a: Rect, w: number, h: number, W: number, H: number): Rect {
  const cx = a.x + a.w / 2 - w / 2;
  const cy = a.y + a.h / 2 - h / 2;
  const raw =
    side === "right" ? { x: a.x + a.w + GAP, y: cy }
    : side === "left" ? { x: a.x - GAP - w, y: cy }
    : side === "bottom" ? { x: cx, y: a.y + a.h + GAP }
    : { x: cx, y: a.y - GAP - h };
  return { x: clamp(raw.x, MARGIN, W - MARGIN - w), y: clamp(raw.y, MARGIN, H - MARGIN - h), w, h };
}

function valid(c: Rect, a: Rect, W: number, H: number) {
  const fits = c.x >= MARGIN - 0.5 && c.y >= MARGIN - 0.5 && c.x + c.w <= W - MARGIN + 0.5 && c.y + c.h <= H - MARGIN + 0.5;
  const overlaps =
    c.x < a.x + a.w + CLEAR && c.x + c.w > a.x - CLEAR && c.y < a.y + a.h + CLEAR && c.y + c.h > a.y - CLEAR;
  return fits && !overlaps;
}

/** Leader from the card edge facing the anchor to the nearest point on the anchor rect. */
function leader(side: Side, c: Rect, a: Rect): Pick<Placed, "from" | "to"> {
  const inset = 16;
  const acx = a.x + a.w / 2;
  const acy = a.y + a.h / 2;
  const from: [number, number] =
    side === "right" ? [c.x, clamp(acy, c.y + inset, c.y + c.h - inset)]
    : side === "left" ? [c.x + c.w, clamp(acy, c.y + inset, c.y + c.h - inset)]
    : side === "bottom" ? [clamp(acx, c.x + inset, c.x + c.w - inset), c.y]
    : [clamp(acx, c.x + inset, c.x + c.w - inset), c.y + c.h];
  const to: [number, number] = [clamp(from[0], a.x, a.x + a.w), clamp(from[1], a.y, a.y + a.h)];
  return { from, to };
}

/**
 * Pick a side for the card, or null to dock it below the stage.
 * `keep` is the side already in use: it stays while it's still valid, so Read more doesn't flip the card.
 * `force` (with `keep`): stay on that side even if the card now reaches the anchor. Used after Read more,
 * so an expanded card never jumps to the docked position; it clamps to the stage and scrolls inside.
 */
export function place({
  stageW: W,
  stageH: H,
  anchor: a,
  cardW,
  cardH,
  prefer,
  keep,
  force = false,
}: {
  stageW: number;
  stageH: number;
  anchor: Rect;
  cardW: number;
  cardH: number;
  prefer?: Side;
  keep?: Side | null;
  force?: boolean;
}): Placed | null {
  if (keep && force) {
    const card = candidate(keep, a, cardW, cardH, W, H);
    return { side: keep, card, ...leader(keep, card, a) };
  }
  const free: Record<Side, number> = { right: W - (a.x + a.w), left: a.x, bottom: H - (a.y + a.h), top: a.y };
  const sides = (["right", "left", "bottom", "top"] as Side[]).sort((p, q) => free[q] - free[p]);
  const order = [keep, prefer, ...sides].filter((s, i, all): s is Side => !!s && all.indexOf(s) === i);
  for (const side of order) {
    const card = candidate(side, a, cardW, cardH, W, H);
    if (valid(card, a, W, H)) return { side, card, ...leader(side, card, a) };
  }
  return null;
}
