"use client";

import Link from "next/link";
import { clearProgress, useProgress } from "@/lib/progress";
import type { JourneyLesson } from "@/lessons/journeys";

type Row = JourneyLesson & { sceneCount: number };

const LEVEL_LABEL = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" } as const;

export function JourneyList({ lessons }: { lessons: Row[] }) {
  const progress = useProgress();
  const live = lessons.filter((l) => l.live);
  const done = live.filter((l) => progress[l.id]?.done).length;
  const nextUp = live.find((l) => !progress[l.id]?.done);
  const anyProgress = live.some((l) => progress[l.id]);

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="text-slate-400">
          <span className="font-medium text-slate-200">
            {done} of {live.length}
          </span>{" "}
          playable lessons done · {lessons.length - live.length} more coming
        </p>
        {anyProgress && (
          <button onClick={clearProgress} className="text-slate-500 hover:text-slate-300">
            Clear my progress
          </button>
        )}
      </div>

      <ol className="mt-4 overflow-hidden rounded-2xl ring-1 ring-slate-800">
        {lessons.map((l, n) => {
          const p = progress[l.id];
          const seen = p ? Math.min(p.seen.length, l.sceneCount) : 0;
          const isNext = nextUp?.id === l.id;
          const status = !l.live ? "soon" : p?.done ? "done" : p ? "started" : "new";
          const body = (
            <>
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                  status === "done"
                    ? "bg-emerald-400/15 text-emerald-300"
                    : status === "soon"
                      ? "bg-slate-900 text-slate-600"
                      : "bg-slate-800 text-slate-200"
                }`}
                aria-hidden
              >
                {status === "done" ? "✓" : n + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className={`font-semibold ${l.live ? "text-slate-100" : "text-slate-400"}`}>{l.title}</h3>
                  <span className="text-xs text-slate-500">{LEVEL_LABEL[l.level]}</span>
                </div>
                <p className={`mt-1 text-sm ${l.live ? "text-slate-400" : "text-slate-500"}`}>{l.promise}</p>
              </div>
              <span className="shrink-0 self-center text-right text-sm">
                {status === "soon" && <span className="text-slate-600">Coming soon</span>}
                {status === "done" && <span className="text-emerald-300">Done</span>}
                {status === "started" && (
                  <span className="font-medium text-amber-300">
                    Continue · {seen}/{l.sceneCount}
                  </span>
                )}
                {status === "new" && (
                  <span className={isNext ? "font-medium text-slate-100" : "text-slate-400"}>Start →</span>
                )}
              </span>
            </>
          );
          return (
            <li key={l.id} className="border-t border-slate-800 first:border-t-0">
              {l.live ? (
                <Link
                  href={`/lessons/${l.id}`}
                  className={`flex gap-4 px-5 py-4 transition hover:bg-slate-900/70 ${isNext ? "bg-slate-900/50" : ""}`}
                >
                  {body}
                </Link>
              ) : (
                <div className="flex gap-4 px-5 py-4">{body}</div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs text-slate-500">Progress is saved in this browser only. No account needed.</p>
    </div>
  );
}
