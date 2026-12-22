// Smoke test: play every shipping lesson start to finish (M1). Owner: evals.
// Check numbers match evals/smoke/SPEC.md. Scene data comes from each lesson's content.ts.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { lesson as denialOfWallet } from "../../src/lessons/denial-of-wallet/content";
import { ANCHOR_LABELS } from "../../src/lessons/anchor-labels";
import type { LessonContent, Scene } from "../../src/lessons/types";
import { CORE, INTERMEDIATE, JOURNEYS, SHIPPING, foundationFor } from "./curriculum";

const OLD_SLUGS: Record<string, string> = {
  "the-key-that-never-expires": "short-lived-credentials",
  "instructions-hiding-in-the-data": "prompt-injection",
  "the-agent-with-your-keys": "least-privilege-for-coding-agents",
  "who-is-this-agent": "agent-identity",
};
const TEN_A_MONTH = /\$\s?10\s*(a|per|\/|each)?\s*month|\$\s?10\/mo|(ten|10) dollars? (a|per) month/i;
const MOCK_REPLY = "Mocked reply from the smoke test.";

// Every /api/chat request is answered by this mock; none may reach the server. Requests
// outside the one intended chat check are recorded as unexpected and fail the test.
async function guardChat(page: Page) {
  const state = { allowed: false, mocked: 0, seen: 0, unexpected: 0 };
  page.on("request", (r) => {
    if (new URL(r.url()).pathname === "/api/chat") state.seen++;
  });
  await page.route("**/api/chat", async (route) => {
    state.mocked++;
    if (!state.allowed) state.unexpected++;
    await route.fulfill({ status: 200, contentType: "text/plain; charset=utf-8", body: MOCK_REPLY });
  });
  return state;
}

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`console.error: ${m.text()}`);
  });
  return errors;
}

const visible = (l: Locator) => l.filter({ visible: true });
const sceneDot = (page: Page, title: string) => visible(page.getByRole("button", { name: `Go to scene: ${title}`, exact: true }));
const diagram = (page: Page, id: string) => visible(page.getByRole("img", { name: `Diagram for scene: ${id}`, exact: true }));

async function expectScene(page: Page, lesson: LessonContent, i: number) {
  const scene = lesson.scenes[i];
  // The floating callout keeps an invisible measuring copy, so only the visible h2 counts.
  await expect(visible(page.locator("h2"))).toHaveText(scene.title);
  await expect(sceneDot(page, scene.title)).toHaveAttribute("aria-current", "step");
}

// Same rule as Callout.tsx sceneText(): `note` + `more` once migrated, else legacy `line` + `callout`.
const moreText = (s: Scene) => (s.note ? s.more : s.callout);
// "[words](term:id)" renders as "words".
const plain = (t: string) => t.replace(/\[([^\]]+)\]\(term:[a-z0-9-]+\)/g, "$1");
const tapOrClick = (mobile: boolean, l: Locator) => (mobile ? l.tap() : l.click());

// 9. The chat sits behind the "Ask about this scene" tab (desktop) or bottom bar (mobile).
// Open it, check this scene's questions and the input, close it, and check the scene didn't move.
async function checkChatPanel(page: Page, lesson: LessonContent, i: number, mobile: boolean) {
  const scene = lesson.scenes[i];
  const url = page.url();
  const trigger = visible(page.getByRole("button", { name: "Ask about this scene", exact: true }));
  await expect(trigger, "9. chat trigger").toBeVisible();
  await tapOrClick(mobile, trigger);
  const panel = page.locator("#scene-chat");
  await expect(panel, "9. chat opens").toBeVisible();
  await expect(panel.getByText(`About this scene: ${scene.title}.`), "9. intro names this scene").toBeVisible();
  await expect(panel.getByLabel("Ask the guide a question"), "9. chat input").toBeVisible();
  await expect(panel.getByLabel("Ask the guide a question"), "9. input focused on open").toBeFocused();
  for (const q of scene.questions) {
    await expect(panel.getByRole("button", { name: q, exact: true }), `9. suggested "${q}"`).toBeVisible();
  }
  await expectScene(page, lesson, i);
  await tapOrClick(mobile, panel.getByRole("button", { name: "Close chat" }));
  await expect(panel, "9. chat closes").toBeHidden();
  await expectScene(page, lesson, i);
  expect(page.url(), "9. URL unchanged by the chat").toBe(url);
}

for (const lesson of SHIPPING) {
  const journey = JOURNEYS.find(j => j.topics.includes(lesson.id))!;
  const index = journey.lessons.findIndex(l => l.id === lesson.id);
  const intermediate = INTERMEDIATE.some(l => l.id === lesson.id);
  test.describe(lesson.title, () => {
    test("1-6, 9: plays start to finish", async ({ page, request }, info) => {
      const mobile = info.project.name === "mobile";
      const errors = collectErrors(page);
      const chat = await guardChat(page);

      // 1. Loads.
      const res = await page.goto(`/lessons/${lesson.id}`);
      expect(res?.status(), "1. status").toBe(200);
      await expect(page.locator("h1"), "1. h1").toHaveText(lesson.title);
      await expect(page, "1. document title").toHaveTitle(`${lesson.title} · lumo.guide`);
      if (intermediate) {
        const foundation = foundationFor(lesson.id)!;
        await expect(page.getByRole("link", { name: `Review core concept: ${foundation.title}` }))
          .toHaveAttribute("href", `/lessons/${foundation.id}`);
      }

      // 2. Opens with the concept.
      expect(lesson.scenes[0].act, "2. first act").toBe("The idea");
      await expectScene(page, lesson, 0);
      await expect(visible(page.getByText("The idea", { exact: true })), "2. act shown").toBeVisible();

      // 3 + 9. Every scene plays, with its chat panel.
      for (const [i, scene] of lesson.scenes.entries()) {
        await test.step(`3. scene ${i + 1}/${lesson.scenes.length}: ${scene.id}`, async () => {
          await expectScene(page, lesson, i);
          if (intermediate) {
            await expect(visible(page.getByText(scene.line, { exact: true })), "3. full intermediate explanation is visible").toBeVisible();
          }
          const d = diagram(page, scene.id);
          await expect(d, "3. diagram visible").toBeVisible();
          const box = await d.boundingBox();
          expect(box && box.width > 0 && box.height > 0, "3. diagram has size").toBeTruthy();
          await checkChatPanel(page, lesson, i, mobile);
          if (i === Math.floor(lesson.scenes.length / 2) && intermediate) {
            await page.screenshot({ path: test.info().outputPath("intermediate-scene.png"), fullPage: true });
          }
          if (mobile) {
            const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
            expect(overflow, "3. no horizontal scroll on mobile").toBeLessThanOrEqual(0);
          }
          if (i < lesson.scenes.length - 1) {
            const next = visible(page.getByRole("button", { name: "Next →" }));
            if (mobile) await next.tap();
            else await next.click();
          }
        });
      }

      // 4. Finishes.
      await expect(visible(page.getByText("Lesson complete · saved in this browser")), "4. complete").toBeVisible();
      const nextLesson = journey.lessons[index + 1];
      if (nextLesson) {
        const link = visible(page.getByRole("link", { name: "Next lesson →" }));
        await expect(link, "4. next lesson link").toHaveAttribute("href", `/lessons/${nextLesson.id}`);
        expect((await request.get(`/lessons/${nextLesson.id}`)).status(), "4. next lesson loads").toBe(200);
      } else {
        const link = visible(page.getByRole("link", { name: "All lessons →" }));
        await expect(link, "4. end-of-journey link").toHaveAttribute("href", journey.href);
        expect((await request.get("/learn")).status(), "4. learning directory loads").toBe(200);
      }
      const deeper = INTERMEDIATE.find(l => foundationFor(l.id)?.id === lesson.id);
      if (deeper) {
        await expect(page.getByRole("link", { name: `Go deeper: ${deeper.title} →` }))
          .toHaveAttribute("href", `/lessons/${deeper.id}`);
      }
      if (intermediate) {
        await page.getByText("Sources and further reading", { exact: true }).click();
        expect(lesson.sources?.length, "4. intermediate lessons cite sources").toBeGreaterThan(0);
        for (const source of lesson.sources ?? []) {
          await expect(page.getByRole("link", { name: source.title, exact: true })).toHaveAttribute("href", source.url);
        }
      }

      // 5. Progress saved.
      const progress = await page.evaluate(() => JSON.parse(localStorage.getItem("lumo.progress.v1") ?? "{}"));
      expect(progress[lesson.id]?.done, "5. marked done").toBe(true);

      // 6. Back works; arrow keys on desktop.
      const last = lesson.scenes.length - 1;
      await visible(page.getByRole("button", { name: "← Back" })).click();
      await expectScene(page, lesson, last - 1);
      if (!mobile) {
        await page.keyboard.press("ArrowRight");
        await expectScene(page, lesson, last);
        await page.keyboard.press("ArrowLeft");
        await expectScene(page, lesson, last - 1);
      }

      expect(chat.unexpected, "no chat request without the mock").toBe(0);
      expect(chat.seen, "every chat request was mocked").toBe(chat.mocked);
      expect(errors, "no page errors").toEqual([]);
    });

    test("13: callout and Read more", async ({ page }, info) => {
      const mobile = info.project.name === "mobile";
      const errors = collectErrors(page);
      const chat = await guardChat(page);

      // 13a. Read more expands and collapses, on the first scene that has more text.
      const withMore = lesson.scenes.findIndex((s) => moreText(s));
      expect(withMore, "13a. some scene has Read more text").toBeGreaterThanOrEqual(0);
      const s = lesson.scenes[withMore];
      await page.goto(`/lessons/${lesson.id}?scene=${s.id}`);
      await expectScene(page, lesson, withMore);
      const more = plain(moreText(s)!);
      await expect(page.getByText(more), "13a. more text not in page before expanding").toHaveCount(0);
      const btn = visible(page.getByRole("button", { name: "Read more" }));
      await expect(btn, "13a. collapsed").toHaveAttribute("aria-expanded", "false");
      await tapOrClick(mobile, btn);
      await expect(visible(page.getByText(more)), "13a. more text shown").toBeVisible();
      const less = visible(page.getByRole("button", { name: "Show less" }));
      await expect(less, "13a. expanded").toHaveAttribute("aria-expanded", "true");
      await tapOrClick(mobile, less);
      await expect(page.getByText(more), "13a. collapses").toHaveCount(0);

      // 13b. Desktop only (mobile layout is out of scope for now): on a scene with an anchor,
      // the callout floats over the stage, shows the note, and stays inside the stage.
      const anchored = lesson.scenes.findIndex((x) => x.note && x.anchor && x.placement !== "dock");
      if (mobile) {
        // not checked
      } else if (anchored < 0) {
        expect(intermediate, "13b. core lessons have an anchored scene").toBe(true);
        await expect(visible(page.locator("[data-callout-card]")), "13b. deep-dive diagrams use docked notes")
          .toHaveAttribute("data-callout-card", "dock");
      } else {
        const a = lesson.scenes[anchored];
        await page.goto(`/lessons/${lesson.id}?scene=${a.id}`);
        await expectScene(page, lesson, anchored);
        const label = ANCHOR_LABELS[lesson.id]?.[a.anchor!];
        expect(label, `13b. anchor ${a.anchor} is in anchors.ts`).toBeTruthy();
        const card = visible(page.locator("[data-callout-card]"));
        await expect(card, "13b. one visible callout").toHaveCount(1);
        await expect(card.getByText(plain(a.note!)), "13b. note shown").toBeVisible();
        {
          await expect(card, "13b. floats on desktop").toHaveAttribute("data-callout-card", "float");
          const stage = await diagram(page, a.id).boundingBox();
          const box = await card.boundingBox();
          expect(stage && box, "13b. boxes").toBeTruthy();
          const inside =
            box!.x >= stage!.x - 1 && box!.y >= stage!.y - 1 &&
            box!.x + box!.width <= stage!.x + stage!.width + 1 && box!.y + box!.height <= stage!.y + stage!.height + 1;
          expect(inside, "13b. callout stays inside the stage").toBe(true);
        }
      }

      expect(chat.mocked, "no chat requests").toBe(0);
      expect(errors, "no page errors").toEqual([]);
    });

    test("docked scenes keep the full overlay visible", async ({ page }, info) => {
      await page.setViewportSize(info.project.name === "mobile"
        ? { width: 360, height: 740 }
        : { width: 1280, height: 720 });
      if (intermediate) {
        for (const scene of lesson.scenes) {
          await page.goto(`/lessons/${lesson.id}?scene=${scene.id}`);
          const svg = diagram(page, scene.id);
          await expect(svg).toBeVisible();
          await expect.poll(() => svg.evaluate(el => {
            const bounds = el.getBoundingClientRect();
            return [...el.querySelectorAll("text")].every(text => {
              const box = text.getBoundingClientRect();
              return box.left >= bounds.left - 1 && box.right <= bounds.right + 1 &&
                box.top >= bounds.top - 1 && box.bottom <= bounds.bottom + 1;
            }) && document.documentElement.scrollWidth <= window.innerWidth;
          }), { message: `${lesson.id}/${scene.id}: diagram labels stay in frame` }).toBe(true);
        }
        return;
      }
      for (const id of ["cold-open", "side-by-side", "how-to"]) {
        if (!lesson.scenes.some((scene) => scene.id === id)) continue;
        await page.goto(`/lessons/${lesson.id}?scene=${id}`);
        const frame = diagram(page, id).locator("..");
        const overlay = frame.locator(":scope > div");
        await expect(overlay).toHaveCSS("opacity", "1");
        await expect.poll(() => frame.evaluate((el) => {
          const bounds = el.getBoundingClientRect();
          return [...el.querySelectorAll("p, li, table")].every((item) => {
            if (!item.getClientRects().length) return true; // Desktop-only definition on the concept card.
            const box = item.getBoundingClientRect();
            return box.top >= bounds.top - 1 && box.bottom <= bounds.bottom + 1 &&
              box.left >= bounds.left - 1 && box.right <= bounds.right + 1;
          }) && document.documentElement.scrollWidth <= window.innerWidth;
        })).toBe(true);
        if (id === "cold-open") {
          const before = await frame.boundingBox();
          await page.getByRole("button", { name: "Read more" }).click();
          await expect(page.getByRole("button", { name: "Show less" })).toBeVisible();
          expect((await frame.boundingBox())?.width).toEqual(before?.width);
        }
      }
    });

    test("7-8: resume and deep link", async ({ page }) => {
      const errors = collectErrors(page);
      const chat = await guardChat(page);

      // 7. Resume.
      await page.goto(`/lessons/${lesson.id}`);
      for (let i = 0; i < 2; i++) await visible(page.getByRole("button", { name: "Next →" })).click();
      await expectScene(page, lesson, 2);
      await page.reload();
      await expect(page.getByText(`You stopped at “${lesson.scenes[2].title}”.`), "7. resume offer").toBeVisible();
      await page.getByRole("button", { name: "Continue →" }).click();
      await expectScene(page, lesson, 2);

      // 8. Deep link.
      const mid = Math.floor(lesson.scenes.length / 2);
      await page.goto(`/lessons/${lesson.id}?scene=${lesson.scenes[mid].id}`);
      await expectScene(page, lesson, mid);

      // 9 (sending a question) runs against `next dev` in chat.spec.ts: BotID can't load
      // its script on a production build served outside Vercel.

      expect(chat.unexpected, "no chat request without the mock").toBe(0);
      expect(chat.seen, "every chat request was mocked").toBe(chat.mocked);
      expect(errors, "no page errors").toEqual([]);
    });
  });
}

test.describe("site", () => {
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "desktop", "site checks run once, on desktop");
  });

  test("10: old URLs redirect", async ({ request }) => {
    for (const [from, to] of Object.entries(OLD_SLUGS)) {
      const r = await request.get(`/lessons/${from}`, { maxRedirects: 0 });
      expect(r.status(), `10. ${from} status`).toBe(308);
      expect(r.headers()["location"], `10. ${from} location`).toMatch(new RegExp(`/lessons/${to}$`));
    }
  });

  test("11: learning page lists both levels in order", async ({ page, request }) => {
    const errors = collectErrors(page);
    expect((await page.goto("/learn"))?.status(), "11. learning directory status").toBe(200);
    for (const journey of JOURNEYS) {
      const section = page.locator(journey.href.replace("/learn", ""));
      const hrefs = await section.locator("a[href^='/lessons/']").evaluateAll(as => as.map(a => a.getAttribute("href")));
      expect(hrefs, `11. ${journey.name} order`).toEqual(journey.lessons.map(l => `/lessons/${l.id}`));
    }
    await expect(page.getByText("Production readiness", { exact: true })).toHaveCount(0);
    for (const l of SHIPPING) expect((await request.get(`/lessons/${l.id}`)).status(), `11. ${l.id} loads`).toBe(200);
    expect(errors, "no page errors").toEqual([]);
  });

  test("12: Denial of Wallet budget numbers", async ({ page }) => {
    const chat = await guardChat(page);
    for (const scene of denialOfWallet.scenes) {
      await page.goto(`/lessons/${denialOfWallet.id}?scene=${scene.id}`);
      await expect(visible(page.locator("h2"))).toHaveText(scene.title);
      // "Read more" text isn't in the page until expanded.
      if (moreText(scene)) {
        await visible(page.getByRole("button", { name: "Read more" })).click();
        await expect(visible(page.getByText(plain(moreText(scene)!))), "12. Read more expanded").toBeVisible();
      }
      const text = `${await page.locator("body").innerText()}\n${await diagram(page, scene.id).textContent()}`;
      expect(text, `12. no $10 a month on ${scene.id}`).not.toMatch(TEN_A_MONTH);
      if (scene.id === "behind-the-scenes") {
        expect(text, "12. $25 a month").toMatch(/\$\s?25/);
        expect(text, "12. $1 a day").toMatch(/\$\s?1\b/);
      }
    }
    expect(chat.mocked, "no chat requests").toBe(0);
  });
});

test("core and intermediate progress persist independently", async ({ page }) => {
  const core = CORE[0];
  const deeper = INTERMEDIATE[0];
  await page.goto(`/lessons/${core.id}?scene=${core.scenes.at(-1)!.id}`);
  await expect(page.getByText("Lesson complete · saved in this browser")).toBeVisible();
  await page.goto("/learn");
  await expect(page.locator("#journey").getByText("1 of 5", { exact: true })).toBeVisible();
  await expect(page.locator("#intermediate").getByText("0 of 5", { exact: true })).toBeVisible();
  await page.goto(`/lessons/${deeper.id}?scene=${deeper.scenes.at(-1)!.id}`);
  await expect(page.getByText("Lesson complete · saved in this browser")).toBeVisible();
  await page.goto("/learn");
  await page.reload();
  await expect(page.locator("#journey").getByText("1 of 5", { exact: true })).toBeVisible();
  await expect(page.locator("#intermediate").getByText("1 of 5", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Clear all lesson progress" }).first().click();
  await expect(page.locator("#journey").getByText("0 of 5", { exact: true })).toBeVisible();
  await expect(page.locator("#intermediate").getByText("0 of 5", { exact: true })).toBeVisible();
});

test("retired readiness URL leads to the intermediate program", async ({ request }) => {
  const response = await request.get("/readiness", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe("/learn#intermediate");
});


test("product tour leads to the workspace and preserves learning bookmarks", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Security that keeps up");
  await page.getByRole("tab", { name: "History" }).click();
  await expect(page.locator("#view-history")).toBeVisible();
  await page.getByRole("link", { name: "Connect your repo" }).first().click();
  await expect(page).toHaveURL(/\/workspace$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Bring your project");
  await page.goto("/#journey");
  await expect(page).toHaveURL(/\/learn#journey$/);
  await expect(page.locator("#journey")).toBeVisible();
});
