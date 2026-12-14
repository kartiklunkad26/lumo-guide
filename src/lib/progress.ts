"use client";

// Lesson progress, kept in this browser only. No accounts: if storage is blocked
// (private windows, strict settings) everything still works, it just isn't remembered.

import { useSyncExternalStore } from "react";
import { RENAMED_LESSONS } from "./renamed-lessons";

const KEY = "lumo.progress.v1";

export type LessonProgress = {
  /** Scene ids the visitor has seen. */
  seen: string[];
  /** The last scene they were on, for "continue where you left off". */
  last: string;
  /** Reached the final scene. */
  done: boolean;
  updatedAt: number;
};

export type Progress = Record<string, LessonProgress>;

const EMPTY: Progress = {};
const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cacheValue: Progress = EMPTY;

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function mergeProgress(a: LessonProgress, b: LessonProgress): LessonProgress {
  const [older, newer] = (a.updatedAt ?? 0) <= (b.updatedAt ?? 0) ? [a, b] : [b, a];
  return {
    seen: [...new Set([...(older.seen ?? []), ...(newer.seen ?? [])])],
    last: newer.last,
    done: Boolean(a.done || b.done),
    updatedAt: newer.updatedAt,
  };
}

/** Move progress saved under old lesson ids to the renamed ids. Scene ids didn't change. */
function migrate(saved: Progress): Progress {
  if (!Object.keys(saved).some((id) => id in RENAMED_LESSONS)) return saved;
  const out: Progress = {};
  for (const [id, p] of Object.entries(saved)) {
    const newId = RENAMED_LESSONS[id] ?? id;
    out[newId] = out[newId] ? mergeProgress(out[newId], p) : p;
  }
  return out;
}

function snapshot(): Progress {
  const raw = readRaw();
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      const parsed = raw ? JSON.parse(raw) : EMPTY;
      cacheValue = parsed && typeof parsed === "object" ? migrate(parsed as Progress) : EMPTY;
    } catch {
      cacheValue = EMPTY;
    }
  }
  return cacheValue;
}

function write(next: Progress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: progress just isn't remembered.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Progress right now, outside React. */
export function readProgress(): Progress {
  return snapshot();
}

/** All lesson progress for this browser. Empty during server rendering. */
export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, snapshot, () => EMPTY);
}

/** Record that a scene was viewed. Reaching the final scene marks the lesson done. */
export function markSceneSeen(lessonId: string, sceneId: string, isFinal: boolean) {
  const all = snapshot();
  const prev = all[lessonId];
  if (prev && prev.last === sceneId && prev.seen.includes(sceneId) && (prev.done || !isFinal)) return;
  const seen = prev?.seen.includes(sceneId) ? prev.seen : [...(prev?.seen ?? []), sceneId];
  write({
    ...all,
    [lessonId]: { seen, last: sceneId, done: Boolean(prev?.done) || isFinal, updatedAt: Date.now() },
  });
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
  listeners.forEach((l) => l());
}
