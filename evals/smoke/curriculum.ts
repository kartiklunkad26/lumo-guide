import curriculum from "../../content/curriculum.json";
import { getLesson } from "../../src/lessons";

export const JOURNEYS = curriculum.journeys.map(journey => ({
  ...journey,
  href: journey.id === "core-security-primitives" ? "/learn#journey" : "/learn#intermediate",
  lessons: journey.topics.map(getLesson),
}));

export const CORE = JOURNEYS.find(j => j.id === "core-security-primitives")!.lessons;
export const INTERMEDIATE = JOURNEYS.find(j => j.id === "intermediate-security-primitives")!.lessons;
export const SHIPPING = JOURNEYS.flatMap(journey => journey.lessons);

export function foundationFor(id: string) {
  const prerequisites = curriculum.topics.find(topic => topic.id === id)?.prereqs ?? [];
  return CORE.find(lesson => prerequisites.includes(lesson.id));
}
