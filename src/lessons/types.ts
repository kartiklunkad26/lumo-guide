import type { TermId } from "@/lib/glossary";

export type Scene = {
  id: string;
  act: string;
  title: string;
  line: string;
  /** Legacy punchline. Shown as "Read more" only when `note` isn't set. */
  callout?: string;
  /** Short text shown on the diagram (12–18 words). Supports `[words](term:<TermId>)` markup. */
  note?: string;
  /** Behind "Read more" (≤ 45 words). Supports the same term markup. */
  more?: string;
  /** An id from this lesson's `anchors.ts`. Omit to dock the card below the diagram. */
  anchor?: string;
  /** "Pointing at: <label>" on the docked card. Defaults to the anchor's label in anchors.ts. */
  pointingAt?: string;
  /** Override where the callout sits; "dock" always docks it below the diagram. */
  placement?: "right" | "left" | "top" | "bottom" | "dock";
  /** Short summary the chat model uses to pick a scene. */
  about: string;
  /** Suggested questions shown in the chat while this scene is on screen. */
  questions: string[];
  /** Concepts defined (as underlined terms or chips) while this scene is on screen. */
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
  /** Primary references for the lesson's explanations. */
  sources?: { title: string; url: string }[];
  scenes: Scene[];
};
