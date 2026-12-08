"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Canvas } from "./Canvas";
import { SCENES, sceneIndex, type SceneId } from "@/lib/scenes";

type Msg = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "Why is an env var bad if it's encrypted?",
  "What's OIDC, in plain words?",
  "What if someone steals the short-lived one?",
  "How much work is the switch?",
];

export function Story() {
  const [i, setI] = useState(0);
  const scene = SCENES[i];

  const go = useCallback((n: number) => setI(Math.max(0, Math.min(SCENES.length - 1, n))), []);

  // Deep link: ?scene=<id>
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("scene") as SceneId | null;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id && sceneIndex(id) >= 0) setI(sceneIndex(id));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      if (e.key === "ArrowRight") go(i + 1);
      if (e.key === "ArrowLeft") go(i - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go]);

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-slate-100 lg:flex-row">
      <main className="flex flex-1 flex-col gap-5 p-5 lg:p-8">
        <header className="flex items-baseline justify-between">
          <h1 className="text-lg font-semibold tracking-tight">The Key That Never Expires</h1>
          <Link href="/" className="text-sm text-slate-500 hover:text-slate-300">
            ← All lessons
          </Link>
        </header>

        <Canvas scene={scene.id} />

        <section className="min-h-[148px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={scene.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
            >
              <p className="text-xs uppercase tracking-widest text-slate-500">{scene.act}</p>
              <h2 className="mt-1 text-2xl font-semibold">{scene.title}</h2>
              <p className="mt-2 max-w-3xl text-slate-300">{scene.line}</p>
              {scene.callout && (
                <p className="mt-2 max-w-3xl border-l-2 border-amber-300/70 pl-3 text-amber-200">{scene.callout}</p>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        <nav className="flex items-center gap-4">
          <button
            onClick={() => go(i - 1)}
            disabled={i === 0}
            className="rounded-lg px-4 py-2 ring-1 ring-slate-700 hover:bg-slate-900 disabled:opacity-30"
          >
            ← Back
          </button>
          <div className="flex flex-1 justify-center gap-2">
            {SCENES.map((s, n) => (
              <button
                key={s.id}
                onClick={() => go(n)}
                aria-label={`Go to scene: ${s.title}`}
                className={`h-2 rounded-full transition-all ${n === i ? "w-8 bg-slate-100" : "w-2 bg-slate-700 hover:bg-slate-500"}`}
              />
            ))}
          </div>
          <button
            onClick={() => go(i + 1)}
            disabled={i === SCENES.length - 1}
            className="rounded-lg bg-slate-100 px-4 py-2 font-medium text-slate-950 hover:bg-white disabled:opacity-30"
          >
            Next →
          </button>
        </nav>
      </main>

      <Chat currentScene={scene.id} onScene={(id) => go(sceneIndex(id))} />
    </div>
  );
}

function Chat({ currentScene, onScene }: { currentScene: SceneId; onScene: (id: SceneId) => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [msgs, busy]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content: q }];
    setMsgs(next);
    setInput("");
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next, currentScene }),
      });
      const data = (await res.json()) as { reply?: string; scene?: SceneId | null; error?: string };
      if (!res.ok || data.error) throw new Error(data.error ?? "Request failed");
      if (data.scene) onScene(data.scene);
      setMsgs([...next, { role: "assistant", content: data.reply || "…" }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
      setMsgs(msgs);
      setInput(q);
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="flex w-full flex-col border-t border-slate-800 bg-slate-900/40 lg:h-screen lg:w-[380px] lg:border-l lg:border-t-0">
      <div className="border-b border-slate-800 px-5 py-4">
        <p className="font-semibold">Ask about it</p>
        <p className="text-sm text-slate-400">The diagram follows the conversation.</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
        {msgs.length === 0 && (
          <div className="space-y-2">
            {STARTERS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-300 ring-1 ring-slate-800 hover:bg-slate-900"
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {msgs.map((m, n) => (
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
        ))}
        {busy && <p className="animate-pulse text-sm text-slate-500">Thinking…</p>}
        {error && <p className="text-sm text-red-400">{error}</p>}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2 border-t border-slate-800 p-4"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question…"
          className="flex-1 rounded-lg bg-slate-950 px-3 py-2 text-sm ring-1 ring-slate-700 outline-none focus:ring-slate-400"
        />
        <button
          disabled={busy || !input.trim()}
          className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-950 disabled:opacity-30"
        >
          Send
        </button>
      </form>
    </aside>
  );
}
