import { expect, test } from "@playwright/test";

const DESCRIPTION = "Hear how to pronounce Uğur in English and Turkish.";

test("publishes the page and sharing metadata", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("How to pronounce Uğur | say.ugur.dev");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    DESCRIPTION,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://say.ugur.dev/",
  );

  const expectedMeta = {
    'meta[property="og:type"]': "website",
    'meta[property="og:url"]': "https://say.ugur.dev/",
    'meta[property="og:title"]': "How to pronounce Uğur",
    'meta[property="og:description"]': DESCRIPTION,
    'meta[property="og:image"]': "https://say.ugur.dev/og.png",
    'meta[property="og:image:alt"]':
      "Uğur in large ivory serif type on a dark background",
    'meta[name="twitter:card"]': "summary_large_image",
    'meta[name="twitter:title"]': "How to pronounce Uğur",
    'meta[name="twitter:description"]': DESCRIPTION,
    'meta[name="twitter:image"]': "https://say.ugur.dev/og.png",
    'meta[name="twitter:image:alt"]':
      "Uğur in large ivory serif type on a dark background",
  };

  for (const [selector, content] of Object.entries(expectedMeta)) {
    await expect(page.locator(selector)).toHaveAttribute("content", content);
  }
});

test("serves the 1200 by 630 sharing image", async ({ page, request }) => {
  const response = await request.get("/og.png");

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");

  await page.goto("/og.png");
  const image = page.locator("img");
  await expect(image).toHaveJSProperty("naturalWidth", 1200);
  await expect(image).toHaveJSProperty("naturalHeight", 630);
});

test("serves both Hero Serif weights", async ({ request }) => {
  for (const weight of [400, 600]) {
    const response = await request.get(`/fonts/hero-serif-${weight}.woff2`);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("font/woff2");
  }
});

test("loads Hero Serif for the Turkish spelling", async ({ page }) => {
  await page.goto("/");
  // Weight 400 only renders inside the dialog, so open it before checking.
  await page.getByRole("button", { name: "see the pronunciation" }).click();
  await page.evaluate(() => document.fonts.ready);

  const fontState = await page.evaluate(() => {
    const hero = document.querySelector("h1");
    const loadedWeights = [...document.fonts]
      .filter((font) => font.family === "Hero Serif" && font.status === "loaded")
      .map((font) => font.weight)
      .sort();

    return {
      loadedWeights,
      coversTurkishLetters:
        document.fonts.check('400 1rem "Hero Serif"', "Ğğ") &&
        document.fonts.check('600 1rem "Hero Serif"', "Ğğ"),
      heroFamily: hero ? getComputedStyle(hero).fontFamily : "",
    };
  });

  expect(fontState.loadedWeights).toEqual(["400", "600"]);
  expect(fontState.coversTurkishLetters).toBe(true);
  expect(fontState.heroFamily).toContain("Hero Serif");
});
