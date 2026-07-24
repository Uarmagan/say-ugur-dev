import { expect, test } from "@playwright/test";

test("loads the app shell", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.ok()).toBe(true);
  await expect(
    page.getByText("say.ugur.dev scaffold", { exact: true }),
  ).toBeVisible();
});
