import { test, expect } from "@playwright/test";

test("dark mode stays painted while a word link loads and hydrates", async ({ page }) => {
  await page.goto("/");
  const background = () => page.locator("body").evaluate(
    (body) => getComputedStyle(body).backgroundColor,
  );
  const light = await background();
  await page.locator("#theme").click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("night"))).toBe("true");
  const dark = await background();
  expect(dark).not.toBe(light);

  // Hold the app scripts so the server-rendered page paints before hydration.
  const scripts = Promise.withResolvers();
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await scripts.promise;
    await route.continue();
  });
  await page.addInitScript(() => {
    window.backgrounds = new Set();
    function sample() {
      if (document.body && document.querySelector(".headword"))
        window.backgrounds.add(getComputedStyle(document.body).backgroundColor);
      requestAnimationFrame(sample);
    }
    requestAnimationFrame(sample);
  });
  try {
    await page.locator("a.tile").filter({ hasText: "meltem" }).click({ noWaitAfter: true });
    await expect(page.locator(".headword")).toHaveText("meltem");
    await expect.poll(() => page.evaluate(() => window.backgrounds?.size)).toBeGreaterThan(0);
  } finally {
    scripts.resolve();
  }
  await expect.poll(() => page.evaluate(() => localStorage.getItem("recent"))).toBe("[44436]");
  await page.evaluate(() => new Promise((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(resolve)),
  ));
  expect(await page.evaluate(() => [...window.backgrounds])).toEqual([dark]);
  await page.locator("#theme").click();
  await expect.poll(background).toBe(light);
});
