import type { TermId } from "@/lib/glossary";

export type Scene = {
  id: string;
  act: string;
  title: string;
  line: string;
  callout?: string;
  /** Short summary the chat model uses to pick a scene. */
  about: string;
  /** Suggested questions shown in the chat while this scene is on screen. */
  questions: string[];
  /** Concepts defined in the Brief while this scene is on screen. */
  terms: TermId[];
};

export type LessonContent = {
  id: string;
  title: string;
  /** One sentence for page metadata and lesson cards. */
  description: string;
  /** Scene shown as the preview on lesson cards. */
  previewScene: string;
  /** The facts the chat guide must stay consistent with. */
  context: string;
  scenes: Scene[];
};
