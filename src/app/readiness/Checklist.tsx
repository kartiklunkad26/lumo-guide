"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { checks } from "./checks";

const key = "lumo.readiness.v1";
const options = ["Needs a fix", "Verify later", "Verified", "Doesn’t apply"];
type Answers = Record<string, string>;
type Item = (typeof checks)[number] & { lessonTitle: string };

export function Checklist({ items }: { items: Item[] }) {
  const [answers, setAnswers] = useState<Answers>({});
  const [local, setLocal] = useState(true);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "{}");
      const valid = items.filter(item => options.includes(saved?.[item.id]));
      // Restore browser-only answers after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAnswers(Object.fromEntries(valid.map(item => [item.id, saved[item.id]])));
    } catch { setLocal(false); }
  }, [items]);

  function save(next: Answers) {
    setAnswers(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setLocal(true);
    } catch { setLocal(false); }
  }

  const reviewed = items.filter(item => answers[item.id]).length;
  const fixes = items.filter(item => answers[item.id] === "Needs a fix");
  const pending = items.filter(item => answers[item.id] === "Verify later");
  const verified = items.filter(item => answers[item.id] === "Verified").length;
  return (
    <>
      <section className="my-7 rounded-xl bg-(--lumo-panel-2) p-5" aria-live="polite">
        <div className="flex flex-wrap justify-between gap-2">
          <strong>{reviewed} of {items.length} reviewed · {verified} verified</strong>
          {reviewed > 0 && <button className="text-sm underline" onClick={() => {
            if (window.confirm("Clear this checklist for a new review? Lesson progress will stay saved.")) save({});
          }}>Reset checklist</button>}
        </div>
        <p className="mt-2 text-sm">{local ? "Answers stay in this browser. Reset for a different project." : "Storage unavailable. Answers will be lost when you leave."}</p>
        {[...fixes, ...pending].map(item => <a key={item.id} href={`#${item.id}`} className="mt-3 block text-sm underline">{answers[item.id]} · {item.title}</a>)}
        {reviewed === items.length && <p className="mt-3 text-sm">Resolve any open items before launch. This self-review covers only these five questions.</p>}
      </section>
      <ol className="space-y-5">
        {items.map((item, i) => (
          <li key={item.id} id={item.id} className="scroll-mt-4 rounded-xl border border-[#c9cec6] bg-(--lumo-panel) p-6">
            <h2 className="text-xl font-semibold tracking-tight">{i + 1}. {item.title}</h2>
            <p className="mt-3 text-slate-700">{item.why}</p>
            <p className="mt-4"><strong>Try this. </strong>{item.fix}</p>
            <p className="mt-3"><strong>Check it. </strong>{item.verify}</p>
            <Link className="mt-4 inline-block text-sm font-medium text-(--lumo-accent) underline" href={`/lessons/${item.lesson}`}>Related lesson · {item.lessonTitle} →</Link>
            <fieldset className="mt-5 flex flex-wrap gap-2">
              <legend className="sr-only">{item.title}</legend>
              {options.map(option => (
                <label key={option} className="flex cursor-pointer items-center gap-2 rounded-md border border-[#c9cec6] px-3 py-2 text-sm has-checked:bg-(--lumo-panel-2)">
                  <input type="radio" className="accent-(--lumo-accent)" name={item.id} checked={answers[item.id] === option} onChange={() => save({...answers, [item.id]: option})} />
                  {option}
                </label>
              ))}
            </fieldset>
          </li>
        ))}
      </ol>
    </>
  );
}
