// Smoke check 9b: asking the chat never moves the scene (M1). Owner: evals.
// Runs against `next dev` (projects *-dev), because BotID only skips its browser challenge in
// development; a production build served outside Vercel can't load BotID's script.
// /api/chat is mocked in the browser; a request that isn't mocked fails the test.
import { expect, test, type Locator, type Page } from "@playwright/test";
import { lesson as agentIdentity } from "../../src/lessons/agent-identity/content";
import { lesson as denialOfWallet } from "../../src/lessons/denial-of-wallet/content";
import { lesson as leastPrivilege } from "../../src/lessons/least-privilege-for-coding-agents/content";
import { lesson as promptInjection } from "../../src/lessons/prompt-injection/content";
import { lesson as shortLived } from "../../src/lessons/short-lived-credentials/content";

const SHIPPING = [shortLived, promptInjection, denialOfWallet, leastPrivilege, agentIdentity];
const MOCK_REPLY = "Mocked reply from the smoke test.";
const visible = (l: Locator) => l.filter({ visible: true });

async function guardChat(page: Page) {
  const state = { mocked: 0, seen: 0 };
  page.on("request", (r) => {
    if (new URL(r.url()).pathname === "/api/chat") state.seen++;
  });
  await page.route("**/api/chat", async (route) => {
    state.mocked++;
    await route.fulfill({ status: 200, contentType: "text/plain; charset=utf-8", body: MOCK_REPLY });
  });
  return state;
}

for (const lesson of SHIPPING) {
  test(`9: ${lesson.title}: chat answers and the scene doesn't move`, async ({ page }, info) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
    const chat = await guardChat(page);

    const mid = Math.floor(lesson.scenes.length / 2);
    const scene = lesson.scenes[mid];
    await page.goto(`/lessons/${lesson.id}?scene=${scene.id}`);
    const dot = visible(page.getByRole("button", { name: `Go to scene: ${scene.title}`, exact: true }));
    await expect(page.locator("h2")).toHaveText(scene.title);
    await expect(dot).toHaveAttribute("aria-current", "step");

    const q = page.getByRole("button", { name: scene.questions[0], exact: true });
    if (info.project.name.startsWith("mobile")) await q.tap();
    else await q.click();
    await expect(page.getByText(MOCK_REPLY), "9. mocked reply shown").toBeVisible();
    await expect(page.locator("h2"), "9. scene unchanged").toHaveText(scene.title);
    await expect(dot, "9. scene dot unchanged").toHaveAttribute("aria-current", "step");

    expect(chat.mocked, "9. exactly one chat request").toBe(1);
    expect(chat.seen, "every chat request was mocked").toBe(chat.mocked);
    expect(errors, "no page errors").toEqual([]);
  });
}
