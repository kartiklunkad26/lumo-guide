"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type { Scene } from "@/lessons/types";

type Msg = { role: "user" | "assistant"; content: string };

const PANEL_ID = "scene-chat";

function ChatIcon({ className = "" }: { className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--lumo-brass)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M4 5h16v11H9l-5 4z" />
    </svg>
  );
}

/**
 * "Ask about this scene": a tab and right-hand drawer on desktop, a bottom bar and sheet on phones.
 * It explains the scene on screen and never changes it. Open/closed and the history survive scene changes.
 */
export function SceneChat({
  lessonId,
  scenes,
  currentScene,
  desktop,
}: {
  lessonId: string;
  scenes: Scene[];
  currentScene: string;
  desktop: boolean;
}) {
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const tabRef = useRef<HTMLButtonElement>(null);
  const barRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Opening moves focus to the input; closing returns it to whichever trigger is showing.
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) (desktop ? tabRef : barRef).current?.focus();
    wasOpen.current = open;
  }, [open, desktop]);

  // Esc closes (a term popover, if open, takes Esc first).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // The phone sheet is modal: lock the page behind it.
  useEffect(() => {
    if (!open || desktop) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, desktop]);

  const title = scenes.find((s) => s.id === currentScene)?.title ?? "";

  return (
    <>
      {/* Desktop trigger: a tab on the right edge. Stays mounted (under the open drawer) so its state is accurate. */}
      <button
        ref={tabRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={PANEL_ID}
        className="fixed top-1/2 right-0 z-30 hidden h-[220px] w-12 -translate-y-1/2 flex-col items-center justify-center gap-2.5 rounded-l-xl border border-r-0 border-(--lumo-faint) bg-(--lumo-panel) text-(--lumo-ink) hover:bg-(--lumo-panel-2) lg:flex"
      >
        <ChatIcon />
        <span className="text-sm font-medium [writing-mode:vertical-rl]">Ask about this scene</span>
      </button>

      {/* Phone trigger: a sticky bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 h-[72px] border-t border-(--lumo-panel-2) bg-(--lumo-bg) px-4 py-3 lg:hidden">
        <button
          ref={barRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls={PANEL_ID}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-(--lumo-faint) bg-(--lumo-panel) text-[15px] font-medium text-(--lumo-ink)"
        >
          <ChatIcon />
          Ask about this scene
        </button>
      </div>

      <AnimatePresence>
        {open && !desktop && (
          <motion.button
            key="scrim"
            type="button"
            aria-label="Close chat"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-[rgba(2,6,23,.7)]"
          />
        )}
      </AnimatePresence>

      {/* Stays mounted while closed so a reply in progress and the history aren't lost. */}
      <motion.aside
        id={PANEL_ID}
        aria-label="Ask about this scene"
        data-no-arrows={desktop ? undefined : ""}
        hidden={!open}
        initial={false}
        animate={open ? { x: 0, y: 0 } : desktop ? { x: 400, y: 0 } : { x: 0, y: "100%" }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="fixed inset-x-0 bottom-0 z-50 flex h-[75dvh] flex-col rounded-t-[18px] border-t border-(--lumo-faint) bg-(--lumo-bg) lg:inset-x-auto lg:top-16 lg:right-0 lg:z-40 lg:h-auto lg:w-[400px] lg:rounded-none lg:border-t-0 lg:border-l lg:border-l-(--lumo-panel-2) lg:shadow-[-20px_0_40px_rgba(0,0,0,.45)]"
      >
        <div aria-hidden="true" className="mx-auto mt-2 h-1 w-10 rounded-sm bg-(--lumo-faint) lg:hidden" />
        <div className="flex items-center justify-between border-b border-(--lumo-panel-2) py-2.5 pr-3 pl-5">
          <span className="flex items-center gap-2 text-base font-semibold text-(--lumo-ink)">
            <ChatIcon />
            Ask about this scene
          </span>
          <button
            type="button"
            aria-label="Close chat"
            onClick={() => setOpen(false)}
            className="grid h-11 w-11 place-items-center rounded-lg text-(--lumo-muted) hover:bg-(--lumo-panel-2) hover:text-(--lumo-ink)"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
        <Chat lessonId={lessonId} scenes={scenes} currentScene={currentScene} sceneTitle={title} inputRef={inputRef} />
      </motion.aside>
    </>
  );
}

// Unchanged chat logic from the old Story layout; only the markup changed.
function Chat({
  lessonId,
  scenes,
  currentScene,
  sceneTitle,
  inputRef,
}: {
  lessonId: string;
  scenes: Scene[];
  currentScene: string;
  sceneTitle: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  // The reply being streamed right now, so a new question, a scene change or
  // leaving the page can stop it.
  const inFlight = useRef<AbortController | null>(null);

  // Suggested questions follow the scene on screen; hide ones already asked.
  const asked = new Set(msgs.filter((m) => m.role === "user").map((m) => m.content));
  const suggestions = (scenes.find((s) => s.id === currentScene)?.questions ?? []).filter((q) => !asked.has(q));
  const waiting = busy && !msgs[msgs.length - 1]?.content;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, busy]);

  // A reply is about the scene it was asked on: stop it when the scene changes or the chat unmounts.
  useEffect(() => () => inFlight.current?.abort(), [currentScene]);

  async function send(text: string) {
    const q = text.trim();
    if (!q) return;
    // Asking again mid-reply stops the old reply and keeps what had arrived.
    inFlight.current?.abort();
    const ctrl = new AbortController();
    inFlight.current = ctrl;
    const isCurrent = () => inFlight.current === ctrl;

    const next: Msg[] = [...msgs.filter((m) => m.content), { role: "user", content: q }];
    setMsgs([...next, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    setError(null);
    let reply = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, messages: next, currentScene, stream: true }),
        signal: ctrl.signal,
      });
      // 429 comes from the firewall's per-visitor rate limit (10 a minute), which doesn't send our JSON.
      if (res.status === 429) throw new Error("That's a lot of questions in a row. Wait a minute, then try again.");
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error ?? "Request failed");
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += value;
        if (isCurrent()) setMsgs([...next, { role: "assistant", content: reply.trimStart() }]);
      }
      if (isCurrent()) setMsgs([...next, { role: "assistant", content: reply.trim() || "…" }]);
    } catch (e) {
      if (!isCurrent()) return; // replaced by a newer question; that one owns the chat now
      if (ctrl.signal.aborted) {
        // Scene changed or the chat closed. Keep a partial answer; if nothing came yet,
        // take the question back so it can be asked on the new scene.
        if (!reply.trim()) {
          setMsgs(next.slice(0, -1));
          setInput((cur) => cur || q);
        }
      } else {
        // fetch and stream failures are TypeErrors with browser-specific text; our own errors carry the route's message.
        setError(e instanceof TypeError || !(e instanceof Error) ? "Couldn't reach the guide. Try again." : e.message);
        setMsgs(next.slice(0, -1));
        setInput(q);
      }
    } finally {
      if (isCurrent()) {
        inFlight.current = null;
        setBusy(false);
      }
    }
  }

  return (
    <>
      <div className="flex-1 space-y-3 overflow-y-auto p-5">
        <p className="text-[13px] leading-snug text-(--lumo-muted)">
          About this scene: <span className="font-semibold text-(--lumo-ink)">{sceneTitle}</span>. The diagram stays as it is.
        </p>
        {msgs.map((m, n) =>
          m.content ? (
            <div
              key={n}
              className={
                m.role === "user"
                  ? "ml-8 rounded-xl rounded-br-sm bg-(--lumo-panel-2) px-3 py-2 text-sm text-(--lumo-ink)"
                  : "mr-4 text-sm leading-relaxed whitespace-pre-wrap text-(--lumo-body)"
              }
            >
              {m.content}
            </div>
          ) : null,
        )}
        {waiting && <p className="animate-pulse text-sm text-(--lumo-muted)">Thinking…</p>}
        {error && <p className="text-sm text-(--lumo-danger)">{error}</p>}
        {!busy && suggestions.length > 0 && (
          <div className="space-y-2 pt-2">
            <p className="text-xs font-semibold tracking-[.06em] text-(--lumo-muted) uppercase">
              {msgs.length > 0 ? "You could also ask" : "Suggested"}
            </p>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => send(s)}
                className="block min-h-11 w-full rounded-[10px] border border-(--lumo-faint) bg-(--lumo-panel) px-3.5 py-2.5 text-left text-sm text-(--lumo-ink) hover:bg-(--lumo-panel-2)"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2 border-t border-(--lumo-panel-2) px-4 py-3"
      >
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about this scene…"
          aria-label="Ask the guide a question"
          className="min-h-11 min-w-0 flex-1 rounded-lg bg-(--lumo-panel) px-3 py-2 text-base text-(--lumo-ink) ring-1 ring-(--lumo-faint) outline-none placeholder:text-(--lumo-muted) focus:ring-(--lumo-muted) lg:text-sm"
        />
        <button
          aria-label="Send"
          disabled={!input.trim()}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-(--lumo-brass) text-(--lumo-bg) disabled:opacity-30"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
    </>
  );
}
