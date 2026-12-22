import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const curriculum = JSON.parse(readFileSync(new URL("../../content/curriculum.json", import.meta.url), "utf8")) as {
  journeys: { id: string; topics: string[] }[];
  topics: { id: string; level: string; prereqs: string[] }[];
};

test("every core primitive has one intermediate lesson with its own progress identity", () => {
  const core = curriculum.journeys.find(j => j.id === "core-security-primitives")!;
  const intermediate = curriculum.journeys.find(j => j.id === "intermediate-security-primitives")!;
  assert.ok(core && intermediate, "both learning levels are present");
  assert.equal(new Set([...core.topics, ...intermediate.topics]).size, core.topics.length + intermediate.topics.length);
  for (const id of core.topics) {
    const coreTopic = curriculum.topics.find(t => t.id === id)!;
    assert.equal(coreTopic.level, "beginner");
    const deeper = intermediate.topics.map(id => curriculum.topics.find(t => t.id === id)!)
      .filter(t => t.prereqs.includes(id));
    assert.equal(deeper.length, 1, `${id} should have one paired deep dive`);
    assert.equal(deeper[0].level, "intermediate");
  }
});

test("published journey entries have playable content and valid scene navigation", async () => {
  const ids = curriculum.journeys.flatMap(j => j.topics);
  for (const id of ids) {
    const { lesson } = await import(new URL(`./${id}/content.ts`, import.meta.url).href);
    assert.equal(lesson.id, id);
    assert.ok(lesson.scenes.length >= 3, `${id} has enough scenes for navigation`);
    const sceneIds = lesson.scenes.map((s: { id: string }) => s.id);
    assert.equal(new Set(sceneIds).size, sceneIds.length, `${id} has unique scene IDs`);
    assert.ok(sceneIds.includes(lesson.previewScene), `${id} has a valid preview scene`);
    for (const scene of lesson.scenes) {
      assert.ok(scene.title && scene.about && scene.note, `${id}/${scene.id} has teaching and chat context`);
      assert.ok(scene.questions.length > 0, `${id}/${scene.id} offers questions`);
    }
  }
});
