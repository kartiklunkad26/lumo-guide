import type { Metadata } from "next";
import { Story } from "@/components/Story";
import { getLesson } from "@/lessons";
import { journeyContext } from "@/lessons/journeys";

const lesson = getLesson("least-privilege-for-coding-agents");

export const metadata: Metadata = {
  title: `${lesson.title} · lumo.guide`,
  description: lesson.description,
};

export default function Page() {
  return <Story lesson={lesson} journey={journeyContext(lesson.id)} />;
}
