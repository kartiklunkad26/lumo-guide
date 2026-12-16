"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GLOSSARY, type TermId } from "@/lib/glossary";
import type { Segment } from "@/lib/terms";

const nameOf = (id: string) => GLOSSARY[id as TermId]?.term ?? id;

/** Which term popover is open in a card ("<where>:<index>"), so only one is open at a time. */
export type TermState = { open: string | null; setOpen: (key: string | null) => void; idBase: string };

/** Text with key terms as buttons that open their glossary definition. */
export function TermText({ segments, where, state }: { segments: Segment[]; where: string; state: TermState }) {
  return (
    <>
      {segments.map((s, i) =>
        s.term && s.term in GLOSSARY ? (
          <TermButton key={i} id={s.term as TermId} label={s.text} k={`${where}-${i}`} state={state} />
        ) : (
          <Fragment key={i}>{s.text}</Fragment>
        ),
      )}
    </>
  );
}

/** "Terms: <chip> · <chip>" for terms that don't appear in the shown text. */
export function TermChips({ ids, state }: { ids: string[]; state: TermState }) {
  if (ids.length === 0) return null;
  return (
    <p className="mt-2 text-sm text-(--lumo-muted)">
      Terms:{" "}
      {ids.map((id, i) => (
        <Fragment key={id}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          <TermButton id={id as TermId} label={nameOf(id)} k={`chip-${i}`} state={state} />
        </Fragment>
      ))}
    </p>
  );
}

function TermButton({ id, label, k, state }: { id: TermId; label: string; k: string; state: TermState }) {
  const ref = useRef<HTMLButtonElement>(null);
  const open = state.open === k;
  const popId = `${state.idBase}-term-${k}`;
  return (
    <>
      <button
        ref={ref}
        type="button"
        aria-expanded={open}
        aria-controls={popId}
        onClick={() => state.setOpen(open ? null : k)}
        // Inline-looking text with a 44px-tall hit area.
        className="-my-3 inline cursor-pointer py-3 text-inherit underline decoration-(--lumo-accent) decoration-dotted decoration-2 underline-offset-[5px] hover:text-(--lumo-ink) focus-visible:rounded focus-visible:outline-2 focus-visible:outline-(--lumo-accent)"
      >
        {label}
      </button>
      {open && <Popover id={popId} term={id} anchor={ref} close={() => state.setOpen(null)} />}
    </>
  );
}

function Popover({
  id,
  term,
  anchor,
  close,
}: {
  id: string;
  term: TermId;
  anchor: React.RefObject<HTMLButtonElement | null>;
  close: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number; width: number } | null>(null);

  // Above the term, below it if there's no room; inside the viewport. On phones, as wide as the card.
  useLayoutEffect(() => {
    const place = () => {
      const btn = anchor.current;
      const pop = ref.current;
      if (!btn || !pop) return;
      const b = btn.getBoundingClientRect();
      const vw = document.documentElement.clientWidth;
      const card = btn.closest("[data-callout-card]")?.getBoundingClientRect();
      const phone = vw < 1024 && card;
      const width = phone ? card.width : Math.min(280, vw - 16);
      const left = phone ? card.left : Math.min(Math.max(b.left, 8), vw - width - 8);
      const h = pop.offsetHeight;
      const top = b.top - h - 8 >= 8 ? b.top - h - 8 : b.bottom + 8;
      setPos({ left, top, width });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [anchor]);

  // Esc closes this first (before the chat) and returns focus; so does a click anywhere else.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopImmediatePropagation();
      close();
      anchor.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || anchor.current?.contains(t)) return;
      close();
    };
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("pointerdown", onDown, true);
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("pointerdown", onDown, true);
    };
  }, [anchor, close]);

  return createPortal(
    <div
      ref={ref}
      id={id}
      data-term-popover
      style={{ position: "fixed", left: pos?.left ?? 0, top: pos?.top ?? 0, width: pos?.width, visibility: pos ? "visible" : "hidden" }}
      className="z-[60] max-w-[calc(100vw-16px)] rounded-[10px] border border-(--lumo-faint) bg-(--lumo-panel) px-3.5 py-3 text-left shadow-[0_10px_30px_rgba(28,65,63,.16)] lg:max-w-[280px]"
    >
      <span className="block text-xs font-semibold text-(--lumo-accent)">{GLOSSARY[term].term}</span>
      <span className="mt-1 block text-sm leading-snug text-(--lumo-ink)">{GLOSSARY[term].definition}</span>
    </div>,
    document.body,
  );
}
