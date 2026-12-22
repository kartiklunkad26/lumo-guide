# Smoke test spec: core concepts and intermediate deep dives

Owner: `evals`. Checks live in `lessons.spec.ts` and `chat.spec.ts`; `curriculum.ts` derives shipped journeys and prerequisite relationships from `content/curriculum.json` and the lesson registry. Run `npm run smoke` from `app/` before a production deploy. CI remains outside the current scope.

## Scope and execution

The suite covers ten shipped lessons in two independently ordered journeys:

| Core security primitives | Intermediate deep dive |
| --- | --- |
| `short-lived-credentials` | `credential-lifecycle` |
| `prompt-injection` | `trust-boundaries` |
| `denial-of-wallet` | `budgets-and-backpressure` |
| `least-privilege-for-coding-agents` | `permission-boundaries` |
| `agent-identity` | `identity-and-delegation` |

- Report desktop playthrough results as **N/10**, with **N/5 core** and **N/5 intermediate** when helpful. All ten playthroughs, per-lesson checks, site checks and ten mocked chat-send checks must pass.
- The launch gate uses Chromium at **1440×900**. Diagram bounds checks use **1280×720**. Optional `SMOKE_MOBILE=1` adds Chromium with iPhone 13 viewport/touch settings (390×844), and 360×740 for bounds checks. Mobile results are informational under the existing desktop launch scope; report any problems found.
- The config starts a production build on port 3310 with `VERCEL_ENV=production`, plus `next dev` on port 3311 for chat-send checks. It targets local servers, not the deployed website.
- Hidden or unbuilt lessons, including Hashing, are outside the shipped journey suite.
- Each test starts with a fresh browser context and empty local storage. Tests deliberately create saved progress where needed.
- Chat requests are mocked so the suite does not spend model credits. Service workers are blocked. Chat checks compare observed requests with intercepted requests and fail on unexpected calls.
- Wait for page state, scene titles and `aria-current`, using the configured ten-second expectation timeout rather than fixed sleeps.
- A floating callout has an invisible measuring copy. Match scene headings and callouts using visible-only locators.

## Per-lesson checks

Scene titles, order and suggested questions come from each lesson's `content.ts`.

1. **Page and foundation load.** `/lessons/<id>` returns 200, the H1 matches the lesson title, and the document title is `<title> · lumo.guide`. Each intermediate lesson links to its matching beginner lesson through “Review core concept: <title>”.
2. **Concept first.** The first scene is the first content scene, with act “The idea”, its expected heading and the active scene dot.
3. **Every scene plays.** Check the visible heading, current scene dot, and a visible diagram with nonzero dimensions before advancing with “Next →”. Intermediate scenes must show the complete explanation from `scene.line`, including its definitions; supplementary detail remains behind “Read more”. Open and close the chat panel on every scene. Assert no page or console errors. Optional mobile runs also check for horizontal page overflow.
4. **Completion and navigation.** The final scene shows “Lesson complete · saved in this browser”. Within each journey, “Next lesson →” points to the next lesson and that page returns 200. At the end of a journey, “All lessons →” returns to its section: `/learn#journey` for core or `/learn#intermediate` for deep dives. Every core completion links to its matching intermediate lesson through “Go deeper: <title> →”. For each intermediate lesson, expand “Sources and further reading”, require at least one source, and verify source labels and URLs against the lesson data.
5. **Saved completion.** The completed lesson's own entry in `localStorage["lumo.progress.v1"]` has `done: true`.
6. **Back and keyboard navigation.** Back from the final scene reaches the preceding scene. Desktop ArrowRight and ArrowLeft advance and return correctly.
7. **Resume.** After visiting the third scene, reload and accept “Continue →” from the resume offer; the same scene becomes current.
8. **Scene deep links.** Opening `?scene=<id>` for a middle scene selects that scene directly.
9. **Chat preserves the lesson.** On each scene, “Ask about this scene” opens `#scene-chat` with the expected scene introduction, suggested questions and focused input. Closing leaves the scene and URL unchanged. In `chat.spec.ts`, one middle-scene question per lesson receives exactly one mocked reply; the heading, scene dot and URL remain unchanged, and reopening chat preserves the reply. Chat-send checks use the development server because BotID's production challenge is not available on the local production server.

## Site and cross-journey checks

10. **Existing lesson redirects.** Four renamed lesson URLs return HTTP 308 to their retained slugs: `the-key-that-never-expires` → `short-lived-credentials`, `instructions-hiding-in-the-data` → `prompt-injection`, `the-agent-with-your-keys` → `least-privilege-for-coding-agents`, and `who-is-this-agent` → `agent-identity`.
11. **Both levels on the learning page.** Core and intermediate sections each list their five lessons in curriculum order, and all ten lesson routes return 200. “Production readiness” is absent.
12. **Existing budget example.** The beginner `denial-of-wallet` lesson contains no obsolete `$10 a month` claim, including expanded explanations and diagram text. Its “This site does it too” scene still shows the configured $25 monthly and $1 daily figures. The intermediate lesson's fictional credit example is separate from these site settings.

Additional integration checks:

- **Independent progress:** completing one core lesson changes only the core counter. Completing the corresponding deep dive changes the intermediate counter too. Both survive reload, and “Clear all lesson progress” clears both.
- **Retired checklist URL:** `/readiness` returns HTTP 307 with `Location: /learn#intermediate`.

Checks 10–12 run once on desktop. Progress and readiness-redirect checks also run in the optional mobile lesson project.

## Callouts, bounds and screenshots

13. **Read more and placement.** Expand and collapse the first available explanation in every lesson, checking content and `aria-expanded`. On desktop, each core lesson must have an anchored scene: its anchor label exists, exactly one visible callout floats, and its box stays inside the diagram. Intermediate lessons may intentionally use docked explanations to keep detailed diagrams unobstructed; when no anchored scene exists, the test requires a docked callout. An absent core anchor fails rather than producing an allowed skip.

The diagram-bounds test checks core `cold-open`, `side-by-side` and `how-to` overlays where present. Visible paragraphs, lists and tables must fit inside the frame; expanding “Read more” on `cold-open` must preserve frame width. For every intermediate scene, every SVG text element must remain inside the SVG bounds. Both paths check that the page has no horizontal overflow.

Each intermediate playthrough saves a full-page screenshot of its middle scene as `intermediate-scene.png` in that test's output directory. The config retains traces on failure. Inspect screenshots before delivery: text-inside-frame assertions do not establish legibility, meaningful diagrams, absence of overlap or accurate teaching. They also do not prove that a floating callout points at the correct object.

## Limits of this suite

- Source-link checks verify rendered URLs, not external site availability or accuracy of the lesson's interpretation.
- Chat is mocked; answer quality and live provider behavior require separate evaluation (`npm run eval:chat`).
- Passing bounds checks is not a complete visual, accessibility or content-quality review. Mobile typography still requires inspection when mobile support is claimed.
- A local production build does not prove Vercel deployed the intended commit. Verify deployment metadata and the live site separately.
- Browser engines other than Chromium are not covered.
