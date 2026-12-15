"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { GLOSSARY } from "@/lib/glossary";
import { markSceneSeen, readProgress } from "@/lib/progress";
import { CANVASES } from "@/lessons/canvases";
import type { JourneyContext } from "@/lessons/journeys";
import type { LessonContent, Scene } from "@/lessons/types";

type Msg = { role: "user" | "assistant"; content: string };

export function Story({ lesson, journey }: { lesson: LessonContent; journey: JourneyContext | null }) {
  const scenes = lesson.scenes;
  const Canvas = CANVASES[lesson.id];
  const [i, setI] = useState(0);
  const [resumeAt, setResumeAt] = useState<number | null>(null);
  const holdFirstMark = useRef(false);
  const scene = scenes[i];
  const isFinal = i === scenes.length - 1;
  const indexOf = useCallback((id: string) => scenes.findIndex((s) => s.id === id), [scenes]);

  const go = useCallback(
    (n: number) => {
      setResumeAt(null);
      holdFirstMark.current = false;
      setI(Math.max(0, Math.min(scenes.length - 1, n)));
    },
    [scenes.length],
  );

  // Deep link (?scene=<id>) wins; otherwise offer to continue an unfinished lesson.
  useEffect(() => {
    const linked = indexOf(new URLSearchParams(window.location.search).get("scene") ?? "");
    if (linked >= 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setI(linked);
      return;
    }
    const saved = readProgress()[lesson.id];
    const at = saved && !saved.done ? indexOf(saved.last) : -1;
    if (at > 0) {
      holdFirstMark.current = true; // don't overwrite their place until they choose
      setResumeAt(at);
    }
  }, [indexOf, lesson.id]);

  useEffect(() => {
    if (holdFirstMark.current) return;
    markSceneSeen(lesson.id, scene.id, isFinal);
  }, [lesson.id, scene.id, isFinal]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go]);

  // Diagram with Back / Next underneath; rendered in the right pane on desktop, inline on mobile.
  const visual = (
    <div className="flex w-full flex-col gap-5">
      <Canvas scene={scene.id} />
      <nav className="flex items-center gap-3">
        <button
          onClick={() => go(i - 1)}
          disabled={i === 0}
          className="rounded-lg px-4 py-2 ring-1 ring-slate-700 hover:bg-slate-900 disabled:opacity-30"
        >
          ← Back
        </button>
        <div className="flex flex-1 justify-center gap-2">
          {scenes.map((s, n) => (
            <button
              key={s.id}
              onClick={() => go(n)}
              aria-label={`Go to scene: ${s.title}`}
              aria-current={n === i ? "step" : undefined}
              className={`h-2 rounded-full transition-all ${n === i ? "w-8 bg-slate-100" : "w-2 bg-slate-700 hover:bg-slate-500"}`}
            />
          ))}
        </div>
        {!isFinal ? (
          <button
            onClick={() => go(i + 1)}
            className="rounded-lg bg-slate-100 px-4 py-2 font-medium text-slate-950 hover:bg-white"
          >
            Next →
          </button>
        ) : journey?.next?.live ? (
          <Link
            href={`/lessons/${journey.next.id}`}
            title={journey.next.title}
            className="rounded-lg bg-emerald-300 px-4 py-2 font-medium text-slate-950 hover:bg-emerald-200"
          >
            Next lesson →
          </Link>
        ) : (
          <Link
            href="/#journey"
            className="rounded-lg bg-slate-100 px-4 py-2 font-medium text-slate-950 hover:bg-white"
          >
            All lessons →
          </Link>
        )}
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 lg:h-screen lg:flex-row lg:overflow-hidden">
      {/* Left column: Brief on top, compact Explain further (chat) below */}
      <div className="flex flex-col border-slate-800 lg:w-[420px] lg:shrink-0 lg:border-r">
        <header className="flex flex-col gap-1 px-5 pt-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-xs text-slate-500">
              {journey ? `${journey.name} · ${journey.position} of ${journey.total}` : "lumo.guide"}
            </p>
            <Link href="/#journey" className="shrink-0 text-sm text-slate-500 hover:text-slate-300">
              ← All lessons
            </Link>
          </div>
          <h1 className="text-lg font-semibold tracking-tight">{lesson.title}</h1>
        </header>

        {/* Visual comes right after the header on small screens */}
        <div className="p-5 lg:hidden">{visual}</div>

        <section className="flex flex-col gap-4 px-5 pb-5 lg:flex-1 lg:overflow-y-auto lg:pt-6">
          {resumeAt !== null && (
            <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-900 px-3 py-2 text-sm ring-1 ring-slate-800">
              <span className="text-slate-400">You stopped at “{scenes[resumeAt].title}”.</span>
              <button onClick={() => go(resumeAt)} className="shrink-0 font-medium text-amber-300 hover:text-amber-200">
                Continue →
              </button>
            </div>
          )}
          <p className="text-xs font-medium uppercase tracking-widest text-slate-500">Brief</p>
          <AnimatePresence mode="wait">
            <motion.div
              key={scene.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
            >
              <p className="text-xs text-slate-500">{scene.act}</p>
              <h2 className="mt-1 text-2xl font-semibold">{scene.title}</h2>
              <p className="mt-2 text-slate-300">{scene.line}</p>
              {scene.callout && (
                <p className="mt-3 border-l-2 border-amber-300/70 pl-3 text-amber-200">{scene.callout}</p>
              )}
              {isFinal && <Finished journey={journey} />}
              {scene.terms.length > 0 && (
                <div className="mt-6 border-t border-slate-800 pt-4">
                  <p className="text-xs font-medium uppercase tracking-widest text-slate-500">Key terms</p>
                  <dl className="mt-3 space-y-3">
                    {scene.terms.map((id) => (
                      <div key={id}>
                        <dt className="text-sm font-medium text-slate-200">{GLOSSARY[id].term}</dt>
                        <dd className="mt-0.5 text-sm leading-relaxed text-slate-400">{GLOSSARY[id].definition}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        <Chat lessonId={lesson.id} scenes={scenes} currentScene={scene.id} />
      </div>

      {/* Right: Visual */}
      <main className="hidden flex-1 items-center justify-center p-8 lg:flex">
        <div className="w-full max-w-[1400px]">{visual}</div>
      </main>
    </div>
  );
}

function Finished({ journey }: { journey: JourneyContext | null }) {
  const next = journey?.next;
  return (
    <div className="mt-5 rounded-xl bg-emerald-400/10 p-4 ring-1 ring-emerald-400/25">
      <p className="text-sm font-medium text-emerald-300">Lesson complete · saved in this browser</p>
      {next ? (
        next.live ? (
          <Link href={`/lessons/${next.id}`} className="mt-2 block font-semibold text-slate-100 hover:underline">
            Next in {journey.name}: {next.title} →
          </Link>
        ) : (
          <p className="mt-2 text-sm text-slate-300">
            Next in {journey.name}: <span className="font-semibold text-slate-100">{next.title}</span>, coming soon.
          </p>
        )
      ) : (
        <Link href="/#journey" className="mt-2 block font-semibold text-slate-100 hover:underline">
          Back to all lessons →
        </Link>
      )}
    </div>
  );
}

function Chat({
  lessonId,
  scenes,
  currentScene,
}: {
  lessonId: string;
  scenes: Scene[];
  currentScene: string;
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
    <section className="flex h-[300px] shrink-0 flex-col border-t border-slate-800 bg-slate-900/40">
      <div className="flex items-baseline justify-between gap-3 px-5 pt-3">
        <p className="text-xs font-medium uppercase tracking-widest text-slate-500">Explain further</p>
        <p className="text-xs text-slate-500">Ask about this scene</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-2">
        {msgs.map((m, n) =>
          m.content ? (
            <div
              key={n}
              className={
                m.role === "user"
                  ? "ml-8 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-950"
                  : "mr-4 whitespace-pre-wrap text-sm leading-relaxed text-slate-200"
              }
            >
              {m.content}
            </div>
          ) : null,
        )}
        {waiting && <p className="animate-pulse text-sm text-slate-500">Thinking…</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        {!busy && suggestions.length > 0 && (
          <div className="space-y-1.5">
            {msgs.length > 0 && <p className="pt-1 text-xs text-slate-500">You could also ask</p>}
            {suggestions.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="block w-full rounded-md px-3 py-1.5 text-left text-xs text-slate-300 ring-1 ring-slate-800 hover:bg-slate-900"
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
        className="flex gap-2 border-t border-slate-800 px-4 py-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question…"
          aria-label="Ask the guide a question"
          className="flex-1 rounded-lg bg-slate-950 px-3 py-2 text-sm ring-1 ring-slate-700 outline-none focus:ring-slate-400"
        />
        <button
          disabled={!input.trim()}
          className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-950 disabled:opacity-30"
        >
          Send
        </button>
      </form>
    </section>
  );
}
