// Run with `npm test`.
import assert from "node:assert/strict";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import type * as Placement from "./placement";

const { place, cardWidth } = (await import(
  pathToFileURL(join(import.meta.dirname, "placement.ts")).href
)) as typeof Placement;

const W = 1000;
const H = 560;
const overlaps = (a: Placement.Rect, b: Placement.Rect, pad = 8) =>
  a.x < b.x + b.w + pad && a.x + a.w > b.x - pad && a.y < b.y + b.h + pad && a.y + a.h > b.y - pad;
const inside = (c: Placement.Rect) => c.x >= 12 && c.y >= 12 && c.x + c.w <= W - 12 && c.y + c.h <= H - 12;

test("card width is clamped between 280 and 360", () => {
  assert.equal(cardWidth(500), 280);
  assert.ok(Math.abs(cardWidth(1200) - 336) < 1e-9);
  assert.equal(cardWidth(2000), 360);
});

test("force keeps the side and stays inside the stage even when it can't clear the anchor", () => {
  const anchor = { x: 300, y: 100, w: 400, h: 360 };
  const p = place({ stageW: W, stageH: H, anchor, cardW: 320, cardH: 400, keep: "right", force: true })!;
  assert.equal(p.side, "right");
  assert.ok(inside(p.card));
});

test("picks the side with the most room and never covers the anchor", () => {
  const anchor = { x: 100, y: 200, w: 150, h: 100 }; // most room on the right
  const p = place({ stageW: W, stageH: H, anchor, cardW: 320, cardH: 180 });
  assert.ok(p);
  assert.equal(p.side, "right");
  assert.ok(inside(p.card));
  assert.ok(!overlaps(p.card, anchor));
});

test("the leader starts on the card edge and ends on the anchor", () => {
  const anchor = { x: 600, y: 200, w: 150, h: 100 };
  const p = place({ stageW: W, stageH: H, anchor, cardW: 320, cardH: 180 })!;
  assert.equal(p.side, "left");
  assert.equal(p.from[0], p.card.x + p.card.w);
  assert.equal(p.to[0], anchor.x);
  assert.ok(p.to[1] >= anchor.y && p.to[1] <= anchor.y + anchor.h);
});

test("a preferred side wins when it fits", () => {
  const anchor = { x: 400, y: 60, w: 200, h: 80 };
  const p = place({ stageW: W, stageH: H, anchor, cardW: 320, cardH: 160, prefer: "bottom" })!;
  assert.equal(p.side, "bottom");
  assert.ok(!overlaps(p.card, anchor));
});

test("falls back to another side when the preferred one can't fit", () => {
  const anchor = { x: 400, y: 30, w: 200, h: 80 };
  const p = place({ stageW: W, stageH: H, anchor, cardW: 320, cardH: 160, prefer: "top" })!;
  assert.notEqual(p.side, "top");
  assert.ok(!overlaps(p.card, anchor));
});

test("docks (null) when the anchor fills the stage", () => {
  const anchor = { x: 40, y: 40, w: 920, h: 480 };
  assert.equal(place({ stageW: W, stageH: H, anchor, cardW: 320, cardH: 160 }), null);
});
