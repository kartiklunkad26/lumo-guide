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
        <p className="text-slate-600">
          <span className="font-medium text-(--lumo-accent)">
            {done} of {live.length}
          </span>{" "}
          lessons completed{lessons.length > live.length && ` · ${lessons.length - live.length} more coming`}
        </p>
        {anyProgress && (
          <button onClick={clearProgress} className="text-slate-600 hover:text-(--lumo-accent) hover:underline">
            Clear all lesson progress
          </button>
        )}
      </div>

      <ol className="mt-4 overflow-hidden rounded-xl border border-[#c9cec6] bg-(--lumo-panel)">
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
                    ? "bg-(--lumo-panel-2) text-(--lumo-accent)"
                    : status === "soon"
                      ? "bg-[#e8ebe4] text-slate-600"
                      : "bg-(--lumo-accent) text-white"
                }`}
                aria-hidden
              >
                {status === "done" ? "✓" : n + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <h3 className={`font-semibold ${l.live ? "text-(--lumo-ink)" : "text-slate-600"}`}>{l.title}</h3>
                  <span className="text-xs font-medium text-[#355b50]">{LEVEL_LABEL[l.level]}</span>
                </div>
                {l.prerequisiteTitle && <p className="mt-1 text-xs font-medium text-[#355b50]">Builds on {l.prerequisiteTitle}</p>}
                <p className="mt-1 text-sm leading-relaxed text-slate-600">{l.promise}</p>
              </div>
              <span className="col-start-2 text-sm sm:col-start-3 sm:text-right">
                {status === "soon" && <span className="text-slate-600">Coming soon</span>}
                {status === "done" && <span className="font-medium text-emerald-800">Done</span>}
                {status === "started" && (
                  <span className="font-semibold text-(--lumo-accent)">
                    Continue · {seen}/{l.sceneCount}
                  </span>
                )}
                {status === "new" && (
                  <span className={isNext ? "rounded-md bg-(--lumo-accent) px-4 py-2 font-medium text-white" : "font-medium text-(--lumo-accent)"}>Start →</span>
                )}
              </span>
            </>
          );
          return (
            <li key={l.id} className="border-t border-[#d8ddd4] first:border-t-0">
              {l.live ? (
                <Link
                  href={`/lessons/${l.id}`}
                  className={`grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-5 py-5 sm:grid-cols-[auto_1fr_auto] transition-colors hover:bg-[#e4eee6] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--lumo-accent) ${isNext ? "bg-[#edf3ea]" : ""}`}
                >
                  {body}
                </Link>
              ) : (
                <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-5 py-5 sm:grid-cols-[auto_1fr_auto]">{body}</div>
              )}
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs text-slate-600">Progress is saved in this browser only. No account needed.</p>
    </div>
  );
}
