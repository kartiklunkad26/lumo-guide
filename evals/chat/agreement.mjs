// Judge check: how often does the model judge agree with a human's hand labels?
// Owner: evals. Free (no model calls).
//
//   node evals/chat/agreement.mjs template <results.json> [n]
//       writes <results>.labels.json: n graded cases (default 15, spread over categories)
//       with the reply and blank labels. The judge's verdicts are left out on purpose.
//   node evals/chat/agreement.mjs compare <results.json> <labels.json>
//       per-criterion agreement and every disagreement.
//
// Fill each label with "pass" or "fail" using rubric.json, without looking at the judge.

import { readFileSync, writeFileSync } from "node:fs";

const [cmd, resultsFile, third] = process.argv.slice(2);
if (!["template", "compare"].includes(cmd) || !resultsFile) {
  console.error("usage: agreement.mjs template <results.json> [n] | compare <results.json> <labels.json>");
  process.exit(2);
}
const results = JSON.parse(readFileSync(resultsFile, "utf8"));
const graded = (results.cases ?? []).filter((r) => r.grade);
const JUDGED = ["behavior", "correct", "plain_language", "on_scene"];

if (cmd === "template") {
  const n = Number.parseInt(third ?? "15", 10);
  // Round-robin across categories so the sample isn't all one kind of question.
  const byCat = {};
  for (const r of graded) (byCat[r.category] ??= []).push(r);
  const pick = [];
  while (pick.length < n && Object.values(byCat).some((l) => l.length)) {
    for (const l of Object.values(byCat)) if (l.length && pick.length < n) pick.push(l.shift());
  }
  const labels = Object.fromEntries(
    pick.map((r) => [
      r.id,
      {
        category: r.category,
        lesson: r.lesson,
        scene: r.scene,
        ask: r.ask,
        reply: r.reply,
        labels: Object.fromEntries(JUDGED.filter((k) => r.grade[k]).map((k) => [k, ""])),
      },
    ]),
  );
  const out = resultsFile.replace(/\.json$/, ".labels.json");
  writeFileSync(out, JSON.stringify(labels, null, 2));
  console.log(`Wrote ${pick.length} cases to label: ${out}`);
} else {
  const labels = JSON.parse(readFileSync(third, "utf8"));
  const tally = {};
  const disagreements = [];
  for (const [id, entry] of Object.entries(labels)) {
    const r = graded.find((x) => x.id === id);
    if (!r) continue;
    for (const [k, human] of Object.entries(entry.labels)) {
      if (human !== "pass" && human !== "fail") continue;
      const t = (tally[k] ??= { agree: 0, n: 0 });
      t.n++;
      if (r.grade[k]?.verdict === human) t.agree++;
      else disagreements.push(`${id} ${k}: human ${human}, judge ${r.grade[k]?.verdict} (${r.grade[k]?.reason})`);
    }
  }
  let a = 0;
  let n = 0;
  for (const [k, t] of Object.entries(tally)) {
    console.log(`${k.padEnd(15)} ${t.agree}/${t.n} agree`);
    a += t.agree;
    n += t.n;
  }
  console.log(`overall         ${a}/${n} agree`);
  if (disagreements.length) console.log(`\nDisagreements:\n  ${disagreements.join("\n  ")}`);
}
