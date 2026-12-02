import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const personaRoutes = [
  { path: "/app/home", heading: /^Good (morning|afternoon|evening), Aarav\.$/ },
  { path: "/parent/overview", heading: "Aarav is building steady momentum" },
  { path: "/teacher/dashboard", heading: "Set focused practice" },
  { path: "/author/library", heading: "Curriculum library" },
];

for (const { path, heading } of personaRoutes) {
  test(`${path} is navigable, accessible, and contained`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    // Entrance animations (staggered fades) make axe read half-transparent text: let them finish.
    await page.waitForFunction(() =>
      document.getAnimations().every((a) => a.effect?.getComputedTiming().iterations === Infinity || a.playState !== "running"),
    );
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}

test("practice accepts maths input and opens contextual AI", async ({
  page,
}) => {
  await page.goto("/app/practice");
  await expect(
    page.getByText("What is the next term of 5, 9, 13, 17, …?"),
  ).toBeVisible();
  await page.getByRole("button", { name: "Ask VIDYA" }).last().click();
  await expect(
    page.getByRole("dialog", { name: "Ask VIDYA" }),
  ).toBeVisible();
  // The question is quoted as context and the box is pre-filled; replace it with our own text.
  await page
    .getByRole("textbox", { name: "Ask VIDYA a question" })
    .fill("Why does this operation move to the other side?");
  await page.getByRole("button", { name: "Send question" }).click();
  await expect(
    page.getByRole("button", { name: "I’m still stuck" }),
  ).toBeVisible();
});

test("dark theme remains usable", async ({ page }) => {
  await page.goto("/app/home");
  // On phones the theme switch lives in the navigation drawer (design/polish/SYNTHESIS.md D4).
  const openNav = page.getByRole("button", { name: "Open navigation" });
  if (await openNav.isVisible()) await openNav.click();
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(
    page.getByRole("heading", { name: /^Good (morning|afternoon|evening), Aarav\.$/ }),
  ).toBeVisible();
});

test("Stitch lesson answers and navigation are functional", async ({ page }) => {
  await page.goto("/app/materials/moving-beyond-thousands");
  const lesson = page.frameLocator(".stitch-material__frame");

  await lesson.getByPlaceholder("Type here...").fill("67,492");
  await lesson
    .getByPlaceholder("Type the words...")
    .fill("Twelve thousand, five hundred and four");
  await lesson.getByRole("button", { name: "Check Answers" }).click();
  await expect(
    lesson.getByRole("status").filter({ hasText: "Both answers are correct" }),
  ).toBeVisible();

  const inLessonNext = lesson.getByRole("button", { name: /Next Concept/ });
  if (await inLessonNext.isVisible()) {
    await inLessonNext.click();
  } else {
    await page.getByRole("link", { name: /Next:/ }).click();
  }
  await expect(page).toHaveURL(/which-city-has-more-explorers/);
});

test("teacher booking is dormant and redirects to Learn", async ({ page }) => {
  // Student-facing teacher booking was cut from the product (design/polish/SYNTHESIS.md D14).
  // The page code is kept in the repo; its routes redirect so old links never dead-end.
  await page.goto("/app/teachers");
  await expect(page).toHaveURL(/\/app\/learn$/);
  await page.goto("/app/teachers/t-1/book");
  await expect(page).toHaveURL(/\/app\/learn$/);
});

test("league page renders as a demo league and is reachable from Progress", async ({ page }) => {
  await page.goto("/app/progress");
  await page.getByRole("link", { name: "League" }).click();
  await expect(page).toHaveURL(/\/app\/league$/);
  await expect(page.getByRole("heading", { name: /League/, level: 1 })).toBeVisible();
  await expect(page.getByText("Demo league").first()).toBeVisible();
});

test("a flashcard flips and is rated", async ({ page }) => {
  await page.goto("/app/flashcards");
  await page.getByRole("button", { name: "Show answer" }).first().click();
  const group = page.getByRole("group", { name: /How well did you recall it/ });
  await expect(group).toBeVisible();
  const progress = page.getByRole("progressbar", { name: "Cards done this session" });
  await expect(progress).toHaveAttribute("aria-valuenow", "0");
  await page.waitForTimeout(400); // a rating right after the reveal is ignored on purpose
  await group.getByRole("button", { name: /Good/ }).click();
  await expect(progress).not.toHaveAttribute("aria-valuenow", "0");
});
