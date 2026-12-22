import curriculum from "../../content/curriculum.json";
import { isHiddenLesson } from "./hidden";
import { LESSONS } from "./index";

export type Level = "beginner" | "intermediate" | "advanced";

export type JourneyLesson = {
  id: string;
  title: string;
  promise: string;
  level: Level;
  prerequisiteTitle?: string;
  /** Playable now, or still a storyboard. */
  live: boolean;
};

export type Journey = {
  id: string;
  name: string;
  href: string;
  for: string;
  outcome: string;
  lessons: JourneyLesson[];
};

const topics = new Map(curriculum.topics.map((t) => [t.id, t]));

function toJourney(j: (typeof curriculum.journeys)[number]): Journey {
  return {
    id: j.id,
    name: j.name,
    href: j.id === "core-security-primitives" ? "/learn#journey" : "/learn#intermediate",
    for: j.for,
    outcome: j.outcome,
    lessons: j.topics.map((id) => {
      const t = topics.get(id);
      if (!t) throw new Error(`Journey ${j.id} lists unknown lesson ${id}`);
      return {
        id, title: t.title, promise: t.promise, level: t.level as Level,
        prerequisiteTitle: j.id === "intermediate-security-primitives" ? topics.get(t.prereqs[0])?.title : undefined,
        live: id in LESSONS && !isHiddenLesson(id),
      };
    }),
  };
}

export const JOURNEYS: Journey[] = curriculum.journeys.map(toJourney);

/** The journey the site leads with. */
export const PRIMARY_JOURNEY = JOURNEYS[0];
export const INTERMEDIATE_JOURNEY = JOURNEYS.find((j) => j.id === "intermediate-security-primitives")!;

/** The lesson after `lessonId` in a journey, if any. */
export function nextInJourney(journey: Journey, lessonId: string): JourneyLesson | null {
  const i = journey.lessons.findIndex((l) => l.id === lessonId);
  return i >= 0 && i < journey.lessons.length - 1 ? journey.lessons[i + 1] : null;
}

/** Where a lesson sits in the journey the site leads with (or the first journey that includes it). */
export type JourneyContext = {
  name: string;
  href: string;
  position: number;
  total: number;
  next: JourneyLesson | null;
  foundation: JourneyLesson | null;
  deepDive: JourneyLesson | null;
};

export function journeyContext(lessonId: string): JourneyContext | null {
  const journey = JOURNEYS.find((j) => j.lessons.some((l) => l.id === lessonId));
  if (!journey) return null;
  return {
    name: journey.name,
    href: journey.href,
    position: journey.lessons.findIndex((l) => l.id === lessonId) + 1,
    total: journey.lessons.length,
    next: nextInJourney(journey, lessonId),
    foundation: journey.id === INTERMEDIATE_JOURNEY.id
      ? PRIMARY_JOURNEY.lessons.find((l) => topics.get(lessonId)?.prereqs.includes(l.id)) ?? null
      : null,
    deepDive: INTERMEDIATE_JOURNEY.lessons.find((l) => topics.get(l.id)?.prereqs.includes(lessonId)) ?? null,
  };
}
