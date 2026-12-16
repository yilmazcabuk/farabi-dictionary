import { test, expect } from "@playwright/test";

async function choose(select, label) {
  if (await select.evaluate(() => CSS.supports("appearance", "base-select"))) {
    await select.click();
    await select.getByRole("option", { name: label, exact: true }).click();
  } else {
    // Native picker options are outside the page's clickable DOM.
    await select.selectOption({ label });
  }
}

test("menu and chevron transitions respect reduced motion", async ({ page }) => {
  test.skip(
    !(await page.evaluate(() => CSS.supports("appearance", "base-select"))),
    "The platform controls native picker animations.",
  );
  await page.goto("/");
  const scope = page.locator("#scope");
  for (const reducedMotion of ["no-preference", "reduce"]) {
    await page.emulateMedia({ reducedMotion });
    await scope.click();
    const durations = await scope.evaluate((el) =>
      ["::picker(select)", "::picker-icon"].map((pseudo) =>
        parseFloat(getComputedStyle(el, pseudo).transitionDuration),
      ),
    );
    for (const duration of durations) {
      if (reducedMotion === "reduce") expect(duration).toBe(0);
      else expect(duration).toBeGreaterThan(0);
    }
    await page.keyboard.press("Escape");
    await expect(scope).toHaveValue("q");
  }
});

test("search mode supports keyboard selection and immediate typing", async ({ page }) => {
  await page.goto("/");
  const scope = page.locator("#scope");
  await scope.click();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(scope).toHaveValue("t");
  await expect(page.getByRole("textbox", { name: "Sözlükte ara" })).toBeFocused();
  await page.keyboard.type("ince");
  await expect(page.locator(".thentry > h2")).toHaveText("ince");
});

test("mobile comparison menus change the word and sense in dark mode", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 720 });
  await page.goto("/#t/a%C4%9F%C4%B1r");
  const target = page.locator(".compare label select");
  await expect(target).toBeVisible();
  await page.locator("#theme").click();
  await choose(target, "hızlı");
  const senses = page.locator(".sense");
  await expect(senses.last().locator("a")).toHaveText("hızlı");
  const left = senses.first();
  await choose(left.locator("select"), "1. anlam");
  await expect(left.locator("select")).toHaveValue("0");
  await expect(left.locator("p")).not.toHaveText("Yavaş.");
});

test("saved words can be sorted from the dropdown", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("farabi", "[44436,53068]"));
  await page.goto("/#saved");
  const words = page.locator("#items b");
  await expect(words).toHaveText(["pusula", "meltem"]);
  await choose(page.locator("#sort"), "A – Z");
  await expect(words).toHaveText(["meltem", "pusula"]);
});
