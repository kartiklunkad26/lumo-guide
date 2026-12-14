import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Story } from "@/components/Story";
import { getLesson } from "@/lessons";
import { isHiddenLesson } from "@/lessons/hidden";
import { journeyContext } from "@/lessons/journeys";

const lesson = getLesson("hashing");
// Not shipping in v1: 404 in production, still viewable locally and in previews.
const hidden = isHiddenLesson(lesson.id);

export const metadata: Metadata = hidden
  ? {}
  : {
      title: `${lesson.title} · lumo.guide`,
      description: lesson.description,
    };

export default function Page() {
  if (hidden) notFound();
  return <Story lesson={lesson} journey={journeyContext(lesson.id)} />;
}
