// Run with `npm test` (Node's built-in runner; Node strips the types).
// Every scene's `anchor` must be in its lesson's anchors.ts, and every inline term must be in the glossary.

import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { LessonContent } from "./types";

const here = dirname(fileURLToPath(import.meta.url));
// Paths are built at runtime so the type checker doesn't need `.ts` import extensions.
const load = (p: string) => import(pathToFileURL(join(here, p)).href);

const lessonIds = readdirSync(here, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(here, d.name, "content.ts")))
  .map((d) => d.name);

test("finds the lessons", () => {
  assert.ok(lessonIds.length >= 6, `only found ${lessonIds.join(", ")}`);
});

for (const id of lessonIds) {
  test(`${id}: has anchors.ts with a label for every anchor`, async () => {
    assert.ok(existsSync(join(here, id, "anchors.ts")), `${id}/anchors.ts is missing`);
    const { ANCHORS } = (await load(`${id}/anchors.ts`)) as { ANCHORS: Record<string, string> };
    for (const [key, label] of Object.entries(ANCHORS)) {
      assert.match(key, /^[a-z0-9-]+$/, `${id}: anchor id "${key}" should be kebab-case`);
      assert.ok(label.trim(), `${id}: anchor "${key}" needs a label`);
    }
    // Every declared id is drawn somewhere in the canvas (whether it shows on a given scene is checked by hand).
    const canvas = readFileSync(join(here, id, "Canvas.tsx"), "utf8");
    for (const key of Object.keys(ANCHORS)) {
      assert.ok(canvas.includes(`"${key}"`), `${id}: anchor "${key}" isn't used in Canvas.tsx`);
    }
  });

  test(`${id}: every scene.anchor exists in anchors.ts`, async () => {
    const { lesson } = (await load(`${id}/content.ts`)) as { lesson: LessonContent };
    const { ANCHORS } = (await load(`${id}/anchors.ts`)) as { ANCHORS: Record<string, string> };
    for (const scene of lesson.scenes) {
      if (scene.anchor === undefined) continue;
      assert.ok(scene.anchor in ANCHORS, `${id}/${scene.id}: anchor "${scene.anchor}" isn't in ${id}/anchors.ts`);
    }
  });

  test(`${id}: every inline term in note/more is in the glossary`, async () => {
    const { lesson } = (await load(`${id}/content.ts`)) as { lesson: LessonContent };
    const { GLOSSARY } = (await load("../lib/glossary.ts")) as { GLOSSARY: Record<string, unknown> };
    const { termIdsIn } = (await load("../lib/terms.ts")) as { termIdsIn: (t: string) => string[] };
    for (const scene of lesson.scenes) {
      for (const field of ["note", "more"] as const) {
        for (const term of termIdsIn(scene[field] ?? "")) {
          assert.ok(term in GLOSSARY, `${id}/${scene.id}: ${field} names unknown term "${term}"`);
        }
      }
    }
  });
}
