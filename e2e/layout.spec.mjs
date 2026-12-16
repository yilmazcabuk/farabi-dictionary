import { expect, test } from "@playwright/test";

for (const width of [375, 600, 1024]) {
  test(`navigation and entry controls stay put at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/kelime/meltem-44436");
    await expect.poll(() => page.evaluate(() => localStorage.getItem("recent")))
      .toBe("[44436]");
    await page.evaluate(() => document.fonts.ready);
    const boxes = (selector) => page.locator(selector).evaluateAll((elements) =>
      elements.map((el) => {
        const { x, y, width, height } = el.getBoundingClientRect();
        return [x, y, width, height];
      }),
    );
    const header = "nav > a, #theme, #scope";
    const entry = ".tools > *, .headword";
    const before = await boxes(header);
    const toolbar = await boxes(entry);
    const save = page.locator(".tools .save");
    for (const pressed of ["true", "false"]) {
      await save.click();
      await expect(save).toHaveAttribute("aria-pressed", pressed);
      expect(await boxes(header)).toEqual(before);
      expect(await boxes(entry)).toEqual(toolbar);
    }
    for (const tab of ["#th", "#fav"]) {
      await page.locator(tab).click();
      await expect(page.locator(tab)).toHaveClass("active");
      expect(await boxes(header)).toEqual(before);
    }
  });
}
