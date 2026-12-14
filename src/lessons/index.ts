// Lesson content registry. Plain data only, so the chat route can use it on the server.

import { lesson as denialOfWallet } from "./denial-of-wallet/content";
import { lesson as fingerprintsForData } from "./fingerprints-for-data/content";
import { lesson as instructionsHidingInTheData } from "./instructions-hiding-in-the-data/content";
import { lesson as theAgentWithYourKeys } from "./the-agent-with-your-keys/content";
import { lesson as theKeyThatNeverExpires } from "./the-key-that-never-expires/content";
import type { LessonContent } from "./types";
import { lesson as whoIsThisAgent } from "./who-is-this-agent/content";

export const LESSONS: Record<string, LessonContent> = Object.fromEntries(
  [
    theKeyThatNeverExpires,
    instructionsHidingInTheData,
    denialOfWallet,
    theAgentWithYourKeys,
    whoIsThisAgent,
    fingerprintsForData,
  ].map((l) => [l.id, l]),
);

export function getLesson(id: string): LessonContent {
  const lesson = LESSONS[id];
  if (!lesson) throw new Error(`Unknown lesson: ${id}`);
  return lesson;
}
