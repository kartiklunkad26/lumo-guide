import curriculum from "../../content/curriculum.json";
import { isHiddenLesson } from "./hidden";
import { LESSONS } from "./index";

export type Level = "beginner" | "intermediate" | "advanced";

export type JourneyLesson = {
  id: string;
  title: string;
  promise: string;
  level: Level;
  /** Playable now, or still a storyboard. */
  live: boolean;
};

export type Journey = {
  id: string;
  name: string;
  for: string;
  outcome: string;
  lessons: JourneyLesson[];
};

const topics = new Map(curriculum.topics.map((t) => [t.id, t]));

function toJourney(j: (typeof curriculum.journeys)[number]): Journey {
  return {
    id: j.id,
    name: j.name,
    for: j.for,
    outcome: j.outcome,
    lessons: j.topics.map((id) => {
      const t = topics.get(id);
      if (!t) throw new Error(`Journey ${j.id} lists unknown lesson ${id}`);
      return { id, title: t.title, promise: t.promise, level: t.level as Level, live: id in LESSONS && !isHiddenLesson(id) };
    }),
  };
}

export const JOURNEYS: Journey[] = curriculum.journeys.map(toJourney);

/** The journey the site leads with. */
export const PRIMARY_JOURNEY = JOURNEYS[0];

/** The lesson after `lessonId` in a journey, if any. */
export function nextInJourney(journey: Journey, lessonId: string): JourneyLesson | null {
  const i = journey.lessons.findIndex((l) => l.id === lessonId);
  return i >= 0 && i < journey.lessons.length - 1 ? journey.lessons[i + 1] : null;
}

/** Where a lesson sits in the journey the site leads with (or the first journey that includes it). */
export type JourneyContext = {
  name: string;
  position: number;
  total: number;
  next: JourneyLesson | null;
};

export function journeyContext(lessonId: string): JourneyContext | null {
  const journey = JOURNEYS.find((j) => j.lessons.some((l) => l.id === lessonId));
  if (!journey) return null;
  return {
    name: journey.name,
    position: journey.lessons.findIndex((l) => l.id === lessonId) + 1,
    total: journey.lessons.length,
    next: nextInJourney(journey, lessonId),
  };
}
