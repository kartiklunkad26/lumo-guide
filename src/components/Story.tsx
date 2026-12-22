"use client";

import { MotionConfig } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { markSceneSeen, readProgress } from "@/lib/progress";
import { useMediaQuery } from "@/lib/useMediaQuery";
import { ANCHOR_LABELS } from "@/lessons/anchor-labels";
import { CANVASES } from "@/lessons/canvases";
import type { JourneyContext } from "@/lessons/journeys";
import type { LessonContent } from "@/lessons/types";
import { CalloutCard, Leader, Pin } from "./Callout";
import { cardWidth, place, type Rect, type Side } from "./placement";
import { SceneChat } from "./SceneChat";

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
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest("input, textarea, [contenteditable], [data-no-arrows]")) return;
      if (document.querySelector("[data-term-popover]")) return;
      go(i + (e.key === "ArrowRight" ? 1 : -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [i, go]);

  // ---- Callout: float it next to its anchor on desktop, otherwise dock it under the stage ----
  const desktop = useMediaQuery("(min-width: 1024px)");
  const [moreFor, setMoreFor] = useState<string | null>(null); // Read more resets on scene change
  const expanded = moreFor === scene.id;
  const stageRef = useRef<HTMLDivElement>(null);
  const { w: stageW, h: stageH, rect, overlay } = useStageAnchor(stageRef, scene.anchor, scene.id);
  const k = stageW / 1000;
  const anchorPx: Rect | null = rect && { x: rect.x * k, y: rect.y * k, w: rect.w * k, h: rect.h * k };
  // Anchors on HTML overlays (concept cards) always dock, so the card never covers the overlay.
  const floatable =
    desktop && !!scene.note && !!anchorPx && !overlay && scene.placement !== "dock" && stageW > 0;

  // Card height now, and its collapsed height for this scene (cards always open collapsed).
  const cardRef = useRef<HTMLDivElement>(null);
  const [heights, setHeights] = useState({ scene: "", collapsed: 0, now: 0 });
  useLayoutEffect(() => {
    const el = cardRef.current;
    if (!floatable || !el) return;
    const measure = () =>
      setHeights((p) => {
        const now = el.offsetHeight;
        const collapsed = expanded && p.scene === scene.id ? p.collapsed : now;
        return p.scene === scene.id && p.collapsed === collapsed && p.now === now ? p : { scene: scene.id, collapsed, now };
      });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [floatable, scene.id, expanded]);
  const cardH = heights.now;

  const cardW = cardWidth(stageW);
  const placeAt = (h: number, keep?: Side) =>
    anchorPx && stageW > 0
      ? place({
          stageW,
          stageH: stageW * 0.56,
          anchor: anchorPx,
          cardW,
          cardH: h,
          prefer: scene.placement && scene.placement !== "dock" ? scene.placement : undefined,
          keep,
          force: !!keep,
        })
      : null;
  // The side is chosen with the card collapsed. Read more then keeps that side (clamped, scrolling
  // inside) instead of jumping to the docked card below the stage.
  const collapsedKnown = floatable && heights.scene === scene.id && heights.collapsed > 0;
  const base = collapsedKnown ? placeAt(heights.collapsed) : null;
  const placed = base && expanded ? placeAt(cardH, base.side) : base;
  const floating = !!placed;
  const measuring = floatable && (heights.scene !== scene.id || heights.collapsed === 0);
  const docked = !floating && !measuring;

  const pointingAt =
    anchorPx && scene.anchor ? (scene.pointingAt ?? ANCHOR_LABELS[lesson.id]?.[scene.anchor] ?? null) : null;

  const cardProps = {
    scene,
    index: i,
    total: scenes.length,
    expanded,
    fullExplanation: !!journey?.foundation,
    onExpand: (open: boolean) => setMoreFor(open ? scene.id : null),
    footer: isFinal ? <Finished journey={journey} lesson={lesson} /> : undefined,
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh flex-col bg-(--lumo-bg) pb-[72px] text-(--lumo-ink) lg:pb-0">
        <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-(--lumo-faint) px-4 lg:h-16 lg:px-6">
          <div className="flex min-w-0 items-center gap-2 text-sm text-(--lumo-muted)">
            <Link href="/" className="flex shrink-0 items-center gap-2 hover:text-(--lumo-ink)">
              <span aria-hidden="true" className="h-4 w-4 rounded-full bg-amber-400" />
              <span className="sr-only text-xl font-semibold tracking-tight text-(--lumo-ink) lg:not-sr-only">lumo.guide</span>
            </Link>
            {journey && (
              <>
                <span aria-hidden="true" className="hidden lg:inline">/</span>
                <Link href={journey.href} className="hidden shrink-0 hover:text-(--lumo-ink) lg:inline">
                  {journey.name}
                </Link>
              </>
            )}
            <span aria-hidden="true" className="hidden lg:inline">/</span>
            <h1 className="truncate text-[15px] font-semibold text-(--lumo-ink) lg:text-sm lg:font-medium">{lesson.title}</h1>
          </div>
          <p className="shrink-0 text-sm text-(--lumo-muted)">
            <span className="lg:hidden">
              {i + 1} / {scenes.length}
            </span>
            <span className="hidden lg:inline">
              Scene {i + 1} of {scenes.length}
            </span>
          </p>
        </header>

        <p className="sr-only" aria-live="polite">
          Scene {i + 1} of {scenes.length}: {scene.title}
        </p>

        <main className="flex flex-col items-center px-2 pt-2 lg:flex-1 lg:justify-center lg:px-12 lg:py-7">
          <div className="flex w-full max-w-[720px] flex-col items-center gap-3 lg:max-w-none">
            {journey?.foundation && (
              <p className="w-full text-center text-xs text-(--lumo-muted) sm:text-sm">
                Intermediate · <Link href={`/lessons/${journey.foundation.id}`} className="underline underline-offset-2 hover:text-(--lumo-ink)">
                  Review core concept: {journey.foundation.title}
                </Link>
              </p>
            )}
            {resumeAt !== null && (
              <div className="flex w-full items-center justify-between gap-3 rounded-lg bg-(--lumo-panel) px-3 py-1.5 text-sm ring-1 ring-(--lumo-faint)">
                <span className="text-(--lumo-muted)">You stopped at “{scenes[resumeAt].title}”.</span>
                <button
                  type="button"
                  onClick={() => go(resumeAt)}
                  className="min-h-9 shrink-0 font-medium text-(--lumo-accent) hover:underline"
                >
                  Continue →
                </button>
              </div>
            )}

            {/* Keep the diagram stable when Read more changes the height of the note. */}
            <div
              className={`relative w-full ${
                floatable
                  ? "lg:max-w-[clamp(480px,(100dvh-192px)*1000/560,1400px)]"
                  : "lg:max-w-[clamp(720px,(100dvh-380px)*1000/560,960px)]"
              }`}
            >
              <div ref={stageRef} className="relative">
                <Canvas scene={scene.id} />
              </div>
              {floatable && (
                <CalloutCard
                  key={scene.id}
                  ref={cardRef}
                  variant="float"
                  hidden={!floating}
                  style={{
                    left: placed?.card.x ?? 0,
                    top: placed?.card.y ?? 0,
                    width: cardW,
                    maxHeight: stageH - 24,
                  }}
                  {...cardProps}
                />
              )}
              {placed && <Leader placed={placed} stageW={stageW} stageH={stageH} sceneId={scene.id} />}
              {docked && anchorPx && <Pin x={anchorPx.x + anchorPx.w / 2} y={anchorPx.y} />}
            </div>

            {docked && (
              <div className="flex w-full justify-center lg:w-[min(720px,100%)]">
                <CalloutCard key={scene.id} variant="dock" pointingAt={pointingAt} {...cardProps} />
              </div>
            )}
          </div>
        </main>

        <nav
          aria-label="Scenes"
          className="flex shrink-0 items-center justify-between gap-2 px-2 py-4 max-[380px]:flex-wrap max-[380px]:[&>div]:order-first max-[380px]:[&>div]:w-full max-[380px]:[&>div]:justify-center sm:px-4 lg:sticky lg:bottom-0 lg:z-20 lg:h-[72px] lg:bg-(--lumo-bg) lg:justify-center lg:gap-10 lg:border-t lg:border-(--lumo-faint) lg:py-0"
        >
          <button
            type="button"
            onClick={() => go(i - 1)}
            disabled={i === 0}
            className="h-11 min-w-[88px] rounded-lg px-3 whitespace-nowrap lg:px-4 text-(--lumo-ink) ring-1 ring-(--lumo-faint) hover:bg-(--lumo-panel-2) disabled:opacity-30 lg:min-w-28"
          >
            ← Back
          </button>
          <div className="flex items-center">
            {scenes.map((s, n) => (
              <button
                key={s.id}
                type="button"
                onClick={() => go(n)}
                aria-label={`Go to scene: ${s.title}`}
                aria-current={n === i ? "step" : undefined}
                className="group grid h-6 place-items-center px-0.5 lg:px-2"
              >
                <span
                  className={`block rounded-full transition-all ${
                    n === i
                      ? "h-1.5 w-[18px] bg-(--lumo-accent) lg:h-2 lg:w-[22px]"
                      : `h-1.5 w-1.5 lg:h-2 lg:w-2 ${n < i ? "bg-(--lumo-progress)" : "bg-(--lumo-faint)"} group-hover:bg-(--lumo-muted)`
                  }`}
                />
              </button>
            ))}
          </div>
          {!isFinal ? (
            <button
              type="button"
              onClick={() => go(i + 1)}
              className="h-11 min-w-[88px] rounded-lg bg-(--lumo-accent) px-3 font-medium whitespace-nowrap lg:px-4 text-white hover:brightness-125 lg:min-w-28"
            >
              Next →
            </button>
          ) : journey?.next?.live ? (
            <Link
              href={`/lessons/${journey.next.id}`}
              title={journey.next.title}
              className="flex h-11 min-w-[88px] items-center justify-center rounded-lg whitespace-nowrap bg-(--lumo-safe) px-3 lg:px-4 font-medium text-white hover:brightness-125 lg:min-w-28"
            >
              Next lesson →
            </Link>
          ) : (
            <Link
              href={journey?.href ?? "/learn#journey"}
              className="flex h-11 min-w-[88px] items-center justify-center rounded-lg whitespace-nowrap bg-(--lumo-accent) px-3 lg:px-4 font-medium text-white hover:brightness-125 lg:min-w-28"
            >
              All lessons →
            </Link>
          )}
        </nav>

        <SceneChat lessonId={lesson.id} scenes={scenes} currentScene={scene.id} desktop={desktop} />
      </div>
    </MotionConfig>
  );
}

/**
 * The stage's size in px and the scene anchor's rect in viewBox units. SVG anchors are read from their
 * declared attributes (never measured from the drawing). HTML overlay anchors use layout offsets, which
 * ignore transforms, so entrance animations don't move them. Re-read on resize and when the diagram changes.
 */
function useStageAnchor(stageRef: RefObject<HTMLDivElement | null>, id: string | undefined, sceneId: string) {
  const [state, setState] = useState<{ w: number; h: number; rect: Rect | null; overlay: boolean }>({
    w: 0,
    h: 0,
    rect: null,
    overlay: false,
  });
  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const find = () => (id ? stage.querySelector(`[data-anchor="${CSS.escape(id)}"]`) : null);
    const read = () => {
      const el = find();
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const overlay = el instanceof HTMLElement;
      let rect: Rect | null = null;
      if (el instanceof HTMLElement) {
        const k = w / 1000;
        let x = 0;
        let y = 0;
        for (let n: HTMLElement | null = el; n && n !== stage; n = n.offsetParent as HTMLElement | null) {
          x += n.offsetLeft;
          y += n.offsetTop;
        }
        rect = k > 0 ? { x: x / k, y: y / k, w: el.offsetWidth / k, h: el.offsetHeight / k } : null;
      } else if (el) {
        const num = (a: string) => Number(el.getAttribute(a) ?? 0);
        rect = { x: num("x"), y: num("y"), w: num("width"), h: num("height") };
      }
      setState((p) =>
        p.w === w && p.h === h && p.overlay === overlay && JSON.stringify(p.rect) === JSON.stringify(rect)
          ? p
          : { w, h, rect, overlay },
      );
    };
    read();
    // Overlays can mount a beat after the scene changes, so check once things have settled.
    const warn =
      id && process.env.NODE_ENV !== "production"
        ? window.setTimeout(() => {
            if (!find()) console.warn(`[callout] anchor ${id} not on scene ${sceneId}`);
          }, 1500)
        : undefined;
    const ro = new ResizeObserver(read);
    ro.observe(stage);
    const mo = new MutationObserver(read);
    mo.observe(stage, { childList: true, subtree: true });
    return () => {
      window.clearTimeout(warn);
      ro.disconnect();
      mo.disconnect();
    };
  }, [stageRef, id, sceneId]);
  return state;
}

function Finished({ journey, lesson }: { journey: JourneyContext | null; lesson: LessonContent }) {
  const next = journey?.next;
  return (
    <div className="mt-3 rounded-xl bg-(--lumo-safe)/10 p-4 ring-1 ring-(--lumo-safe)/25">
      <p className="text-sm font-medium text-(--lumo-safe)">Lesson complete · saved in this browser</p>
      {next ? (
        next.live ? (
          <Link href={`/lessons/${next.id}`} className="mt-2 block font-semibold text-(--lumo-ink) hover:underline">
            Next in {journey.name}: {next.title} →
          </Link>
        ) : (
          <p className="mt-2 text-sm text-(--lumo-body)">
            Next in {journey.name}: <span className="font-semibold text-(--lumo-ink)">{next.title}</span>, coming soon.
          </p>
        )
      ) : (
        <Link href={journey?.deepDive ? "/learn#intermediate" : journey?.href ?? "/learn#journey"} className="mt-2 block font-semibold text-(--lumo-ink) hover:underline">
          {journey?.deepDive ? "Explore intermediate deep dives →" : "Explore more lessons →"}
        </Link>
      )}
      {journey?.deepDive && (
        <Link href={`/lessons/${journey.deepDive.id}`} className="mt-2 block text-sm font-medium text-(--lumo-accent) hover:underline">
          Go deeper: {journey.deepDive.title} →
        </Link>
      )}
      {!!lesson.sources?.length && (
        <details className="mt-3 text-sm text-(--lumo-muted)">
          <summary className="cursor-pointer font-medium">Sources and further reading</summary>
          <ul className="mt-2 space-y-2">
            {lesson.sources.map(source => (
              <li key={source.url}><a href={source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{source.title}</a></li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
