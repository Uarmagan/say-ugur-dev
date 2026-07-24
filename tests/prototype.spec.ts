import { expect, test } from "@playwright/test";

// Playback behavior through real clicks on the prototype page (variant A,
// which surfaces playing state as text). Pins the UI seam across the swap
// from throwaway prototype audio to the player module + shared hook.

test("clicking the name shows playing state until the clip ends", async ({
  page,
}) => {
  await page.goto("/?variant=a");

  await page.getByRole("heading", { name: "Uğur", exact: true }).click();

  await expect(page.getByText("playing…", { exact: true })).toBeVisible();
  await expect(page.getByText("playing…", { exact: true })).toBeHidden({
    timeout: 10_000,
  });
  await expect(page.getByText("tap to hear “oo-er”")).toBeVisible();
});

test("only one breakdown control plays at a time", async ({ page }) => {
  await page.goto("/?variant=a");

  await page.getByRole("button", { name: /er — quick/ }).click();
  await expect(
    page.getByRole("button", { name: "er — quick · playing" }),
  ).toBeVisible();

  await page.getByRole("button", { name: /oo — slow/ }).click();
  await expect(
    page.getByRole("button", { name: "oo — slow · playing" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "er — quick", exact: true }),
  ).toBeVisible();
});
