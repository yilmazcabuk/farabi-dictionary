import { test, expect } from "@playwright/test";

test("a direct entry preserves recent words without cached labels", async ({ page }) => {
  await page.addInitScript(() => {
    if (!localStorage.getItem("recent"))
      localStorage.setItem("recent", "[53068]");
  });
  await page.goto("/kelime/meltem-44436");
  await expect.poll(() => page.evaluate(() => localStorage.getItem("recent")))
    .toBe("[44436,53068]");
  await page.locator("#home").click();
  await expect(page.locator(".chips a")).toHaveText(["meltem", "pusula"]);
  await expect.poll(() => page.evaluate(() => localStorage.getItem("recent-labels")))
    .toBe('[[44436,"meltem"],[53068,"pusula"]]');
});

for (const method of ["keyboard", "click"]) {
  test(`Back restores expanded results and scroll after ${method} selection`, async ({ page }) => {
    await checkBack(page, method);
  });
}

async function checkBack(page, method) {
  await page.goto("/#q/a");
  await page.locator("#more").click();
  const rows = page.locator("#items .item");
  await expect(rows).toHaveCount(60);
  const selected = rows.nth(34);
  if (method === "keyboard") {
    await page.getByRole("textbox", { name: "Sözlükte ara" }).focus();
    for (let i = 0; i < 35; i++) await page.keyboard.press("ArrowDown");
    await expect(selected).toHaveClass(/\bpoint\b/);
  } else {
    await selected.scrollIntoViewIfNeeded();
  }
  await expect(selected).toBeInViewport();
  const href = await selected.locator("a").getAttribute("href");
  expect(href).toMatch(/^\/kelime\//);
  const offset = await page.evaluate(() => scrollY);
  expect(offset).toBeGreaterThan(0);
  if (method === "keyboard") await page.keyboard.press("Enter");
  else await selected.locator("a").click();
  await expect(page).toHaveURL(href);
  await expect(page.locator(".headword")).toBeVisible();
  await page.goBack();
  await expect(rows).toHaveCount(60);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(offset);
  await expect(selected).toBeInViewport();
}
