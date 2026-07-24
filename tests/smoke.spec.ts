import { expect, test } from "@playwright/test";

test("serves both Lora Hero weights", async ({ request }) => {
  for (const weight of [400, 600]) {
    const response = await request.get(`/fonts/lora-hero-${weight}.woff2`);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("font/woff2");
  }
});

test("loads Lora Hero for the Turkish spelling", async ({ page }) => {
  await page.goto("/");
  // Weight 400 only renders inside the dialog, so open it before checking.
  await page.getByRole("button", { name: "see the pronunciation" }).click();
  await page.evaluate(() => document.fonts.ready);

  const fontState = await page.evaluate(() => {
    const hero = document.querySelector("h1");
    const loadedWeights = [...document.fonts]
      .filter((font) => font.family === "Lora Hero" && font.status === "loaded")
      .map((font) => font.weight)
      .sort();

    return {
      loadedWeights,
      coversTurkishLetters:
        document.fonts.check('400 1rem "Lora Hero"', "Ğğ") &&
        document.fonts.check('600 1rem "Lora Hero"', "Ğğ"),
      heroFamily: hero ? getComputedStyle(hero).fontFamily : "",
    };
  });

  expect(fontState.loadedWeights).toEqual(["400", "600"]);
  expect(fontState.coversTurkishLetters).toBe(true);
  expect(fontState.heroFamily).toContain("Lora Hero");
});
