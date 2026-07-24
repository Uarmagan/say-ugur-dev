import { expect, test, type Page } from "@playwright/test";

// The shipping page, driven the way a visitor drives it. Playback is read off
// the status region the page already announces, never off the player module.

const MEANING =
  "Uğur is a Turkish name associated with good luck or a favorable omen.";

const hero = (page: Page) =>
  page.getByRole("button", { name: "Play the English guide to Uğur" });
const native = (page: Page) =>
  page.getByRole("button", { name: "Hear it natively, in Turkish" });
const trigger = (page: Page) =>
  page.getByRole("button", { name: "see the pronunciation" });
const status = (page: Page) => page.getByRole("status");

test("the first screen holds the name, one line, and the native control", async ({
  page,
}) => {
  const response = await page.goto("/");

  expect(response?.ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Uğur" })).toBeVisible();
  await expect(trigger(page)).toBeVisible();
  await expect(native(page)).toBeVisible();
  await expect(status(page)).toHaveText("");
  await expect(page.getByText(MEANING)).toBeHidden();
});

test("the name plays the guide until the clip ends", async ({ page }) => {
  await page.goto("/");

  await hero(page).click();

  await expect(status(page)).toHaveText("playing the guide…");
  await expect(hero(page)).toHaveAttribute("aria-pressed", "true");
  await expect(status(page)).toHaveText("", { timeout: 10_000 });
});

test("the native control plays the Turkish clip", async ({ page }) => {
  await page.goto("/");

  await native(page).click();

  await expect(status(page)).toHaveText("playing in Turkish…");
  await expect(native(page)).toHaveAttribute("aria-pressed", "true");
});

test("starting the Turkish clip takes over from the guide", async ({
  page,
}) => {
  await page.goto("/");

  await hero(page).click();
  await expect(status(page)).toHaveText("playing the guide…");
  await native(page).click();

  await expect(status(page)).toHaveText("playing in Turkish…");
  await expect(hero(page)).toHaveAttribute("aria-pressed", "false");
});

test("clicking the name again stops it", async ({ page }) => {
  await page.goto("/");

  await hero(page).click();
  await expect(status(page)).toHaveText("playing the guide…");
  await hero(page).click();

  await expect(status(page)).toHaveText("");
});

test("the dialog opens with the keyboard and Escape gives focus back", async ({
  page,
}) => {
  await page.goto("/");

  await trigger(page).focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "How to say Uğur" });
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(dialog).toBeHidden();
  await expect(trigger(page)).toBeFocused();
});

test("the dialog holds the fixed spelling, three rows, and the meaning line", async ({
  page,
}) => {
  await page.goto("/");
  await trigger(page).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("“oo-er”")).toBeVisible();
  await expect(dialog.getByText("U", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Ğ", { exact: true })).toBeVisible();
  await expect(dialog.getByText("UR", { exact: true })).toBeVisible();
  await expect(dialog.getByText(MEANING)).toBeVisible();

  // Only U and UR are controls. Ğ plays nothing, so it is not a button.
  await expect(dialog.getByRole("button")).toHaveCount(2);
});

test("U plays from the dialog and only its own row says so", async ({
  page,
}) => {
  await page.goto("/");
  await trigger(page).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button").first().click();

  await expect(dialog.getByRole("button").first()).toContainText("playing…");
  await expect(dialog.getByRole("button").last()).not.toContainText("playing…");
});

test("a clip already playing does not light up a dialog row", async ({
  page,
}) => {
  await page.goto("/");

  await hero(page).click();
  await trigger(page).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button").first()).not.toContainText(
    "playing…",
  );
});

test("tab reaches every control on the first screen", async ({ page }) => {
  await page.goto("/");
  await page.locator("body").click({ position: { x: 5, y: 5 } });

  await page.keyboard.press("Tab");
  await expect(hero(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(trigger(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(native(page)).toBeFocused();
});

test("both clips are served", async ({ request }) => {
  for (const clip of ["ugur-english", "ugur-turkish"]) {
    const response = await request.get(`/audio/${clip}.mp3`);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("audio/mpeg");
  }
});
