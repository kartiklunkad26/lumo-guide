# Smoke test spec: play every shipped lesson (M1)

Owner: `evals` (what it checks). Status: built (`evals/smoke/lessons.spec.ts`, `chat.spec.ts`); run with `npm run smoke` from `app/`. `@playwright/test` pinned, Chromium via `npx playwright install chromium`.
Run it by hand, locally, before every production deploy. CI is out of M1 scope, so don't wire it into CI.

## Scope

- Lessons (in journey order): `short-lived-credentials`, `prompt-injection`, `denial-of-wallet`, `least-privilege-for-coding-agents`, `agent-identity`.
- Viewport: **desktop 1440×900 only.** The M1 launch gate is desktop only (founder, 2026-12-15); no mobile check gates launch. `npm run smoke` runs only the `desktop` and `desktop-dev` projects. The old mobile projects (iPhone 13 size, 390×844) run only with `SMOKE_MOBILE=1`; ignore their results.
- 5 lessons on desktop = **5 playthroughs**. Report as `N/5`. Ship needs 5/5 plus every site check, check 13 on every lesson, and no `skip-13b` annotation (every lesson has at least one migrated, anchored scene).
- Scope: only the 5 shipping lessons. Nothing here checks lessons that aren't shipping (Hashing, unbuilt journey topics).
- Target: a production build, as close to the deploy as possible: `npm run build && npm start` (in `app/`).
- Start every playthrough with empty `localStorage`.
- Free: the smoke test must not spend AI Gateway credit. Mock `/api/chat` (see check 9); fail if a real request reaches it.
- Wait on page state (scene title text, `aria-current`), never fixed sleeps. Fail a scene that takes more than 10 s to settle.
- Layout: "Annotated Diagram" (`tickets/lesson-layout-option3.md`). The diagram and nav render once. A floating callout keeps an invisible measuring copy, so match the `h2` and the callout with visible-only locators.

## Per playthrough (lesson × viewport)

Scene titles, order and suggested questions come from the lesson's `content.ts`; don't hard-code copies.

1. **Loads.** `GET /lessons/<id>` returns 200. `h1` is the lesson title. The document title is `<title> · lumo.guide`.
2. **Opens with the concept.** The first scene shown is the first scene in `content.ts`, its act is "The idea", and its `h2` is the concept term (for example "Prompt injection"), not an incident.
3. **Every scene plays.** For each scene in order:
   - The visible `h2` equals the scene's title, and the scene dot labelled `Go to scene: <title>` has `aria-current="step"`.
   - The diagram is visible with a non-zero size.
   - No uncaught page errors and no `console.error`.
   - Click **Next →**.
4. **Finishes.** On the last scene: "Lesson complete · saved in this browser" is visible. Lessons 1–4 show "Next lesson →" linking to the next journey lesson, and that page returns 200. Lesson 5's end-of-lesson link (if any) works.
5. **Progress saved.** `localStorage["lumo.progress.v1"]` marks this lesson done.
6. **Back works.** Back from the last scene shows the previous scene. ArrowLeft and ArrowRight move one scene.
7. **Resume.** Reload partway through (after clearing the done flag): the page offers "You stopped at “<scene title>”", and accepting it opens that scene.
8. **Deep link.** `/lessons/<id>?scene=<scene id>` for a middle scene opens that scene.
9. **Chat is there and never moves the scene.** The chat sits behind an "Ask about this scene" button (a tab on the right edge on desktop). On each scene: the button is visible; opening it shows the panel (`#scene-chat`) with the intro "About this scene: <title>.", this scene's suggested questions as buttons, and the input labelled "Ask the guide a question" with focus on it; the scene (`h2`, `aria-current`) hasn't changed; "Close chat" hides the panel; the scene and URL still haven't changed.
   Sending (in `chat.spec.ts`, against `next dev`: BotID only skips its browser challenge in development, and its script can't load on a production build served outside Vercel): on one middle scene, open the chat, mock `POST /api/chat` to return a fixed short text stream, click a suggested question, and check that the mocked reply appears and the `h2`, `aria-current` and URL haven't changed. Close the chat (scene unchanged), reopen it, and the reply is still there.

## Site checks (once, desktop, production build)

10. **Old URLs redirect.** Each old slug returns a 308 to its new slug: `the-key-that-never-expires` → `short-lived-credentials`, `instructions-hiding-in-the-data` → `prompt-injection`, `the-agent-with-your-keys` → `least-privilege-for-coding-agents`, `who-is-this-agent` → `agent-identity`.
11. **Home page.** The journey lists the 5 lessons in order, each link returns 200.
12. **Budget numbers match.** No scene in `denial-of-wallet` (visible text including the expanded "Read more" text, and the diagram) shows `$10` a month. The "This site does it too" scene shows $25 a month and $1 a day. (`engineer` fixed the diagram on 2026-12-15; expected to pass.)

## Callout checks (per lesson)

13. **Callout and Read more.**
   a. On the first scene with "Read more" text (`more` once migrated, else the legacy `callout`): that text isn't in the page, the "Read more" button has `aria-expanded="false"`; clicking shows the text and "Show less" (`aria-expanded="true"`); clicking again removes it.
   b. On the first migrated scene with an `anchor` (and no `placement: "dock"`): exactly one visible callout, `data-callout-card="float"`, showing the `note`, with its box inside the stage. The anchor id is in that lesson's `anchors.ts`. If a lesson has no such scene yet, the test records a `skip-13b` annotation instead of failing; a skip means "not migrated" and blocks ship.
   Not checked by code: that the callout points at the right element and covers nothing important. That's the manual check in the ticket (§8).

## Not covered here

- Answer quality of the chat: that's the chat golden set (`npm run eval:chat`).
- Visual design and lesson content quality: the lesson quality rubric (not built yet).
- Phones and mobile layouts: out of scope for M1 (founder, 2026-12-15). Browsers other than Chromium aren't covered.

## To build it

Needs `@playwright/test` as a dev dependency (dependency change, so `platform` reviews), a `playwright.config.ts` with the two viewports and a `webServer` running the production build, and a `test:smoke` script. If that can't be approved in time, run checks 1–12 by hand on the preview URL and record the result in `QUALITY.md`.
