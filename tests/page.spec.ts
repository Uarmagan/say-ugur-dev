import { expect, test, type Page } from "@playwright/test";

// The shipping page, driven the way a visitor drives it. Playback is read off
// the status region the page already announces, never off the player module.

const MEANING =
  "Uğur is a Turkish name associated with good luck or a favorable omen.";

// Names follow CONTEXT.md's glossary: hero, native control, pronunciation
// line, playing state.
const hero = (page: Page) =>
  page.getByRole("button", { name: "Play the English guide to Uğur" });
const nativeControl = (page: Page) =>
  page.getByRole("button", { name: "Hear it natively, in Turkish" });
const pronunciationLine = (page: Page) =>
  page.getByRole("button", { name: "see the pronunciation" });
const playingState = (page: Page) => page.getByRole("status");

interface Frame {
  display: string;
  opacity: number;
  transform: string;
}

// Every frame of the dialog's exit, read inside the page. A retrying matcher
// cannot do this job: toBeHidden would wait the fade out and pass just as
// happily on an exit that never ran.
const filmDialogExit = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<Frame[]>((resolve) => {
        const dialog = document.querySelector("dialog")!;
        const frames: Frame[] = [];
        const start = performance.now();
        dialog.close();
        const tick = () => {
          const style = getComputedStyle(dialog);
          frames.push({
            display: style.display,
            opacity: Number(style.opacity),
            transform: style.transform,
          });
          if (style.display !== "none" && performance.now() - start < 1_000) {
            requestAnimationFrame(tick);
          } else {
            resolve(frames);
          }
        };
        requestAnimationFrame(tick);
      }),
  );

const stillMoving = (frame: Frame) =>
  frame.display !== "none" && frame.opacity > 0 && frame.opacity < 1;

const IDENTITY = ["none", "matrix(1, 0, 0, 1, 0, 0)"];

test("the first screen holds the name, one line, and the native control", async ({
  page,
}) => {
  const response = await page.goto("/");

  expect(response?.ok()).toBe(true);
  await expect(page.getByRole("heading", { name: "Uğur" })).toBeVisible();
  await expect(pronunciationLine(page)).toBeVisible();
  await expect(nativeControl(page)).toBeVisible();
  const mascot = page.locator(".name-mascot");
  await expect(mascot).toHaveCSS("opacity", "0");
  await expect(mascot).toHaveCSS("opacity", "1", { timeout: 2_500 });
  await expect(playingState(page)).toHaveText("");
  await expect(page.getByText(MEANING)).toBeHidden();
});

test("the name plays the guide until the clip ends", async ({ page }) => {
  await page.goto("/");

  await hero(page).click();

  await expect(playingState(page)).toHaveText("playing the guide…");
  await expect(hero(page)).toHaveAttribute("aria-pressed", "true");
  await expect(playingState(page)).toHaveText("", { timeout: 10_000 });
});

test("the native control plays the Turkish clip", async ({ page }) => {
  await page.goto("/");

  await nativeControl(page).click();

  await expect(playingState(page)).toHaveText("playing in Turkish…");
  await expect(nativeControl(page)).toHaveAttribute("aria-pressed", "true");
});

test("starting the Turkish clip takes over from the guide", async ({
  page,
}) => {
  await page.goto("/");

  await hero(page).click();
  await expect(playingState(page)).toHaveText("playing the guide…");
  await nativeControl(page).click();

  await expect(playingState(page)).toHaveText("playing in Turkish…");
  await expect(hero(page)).toHaveAttribute("aria-pressed", "false");
});

test("clicking the name again stops it", async ({ page }) => {
  await page.goto("/");

  await hero(page).click();
  await expect(playingState(page)).toHaveText("playing the guide…");
  await hero(page).click();

  await expect(playingState(page)).toHaveText("");
});

test("the dialog opens with the keyboard and Escape gives focus back", async ({
  page,
}) => {
  await page.goto("/");

  await pronunciationLine(page).focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "How to say Uğur" });
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(dialog).toBeHidden();
  await expect(pronunciationLine(page)).toBeFocused();
});

test("the dialog holds the fixed spelling, three rows, and the meaning line", async ({
  page,
}) => {
  await page.goto("/");
  await pronunciationLine(page).click();

  const dialog = page.getByRole("dialog");
  await expect(dialog.getByText("“oo-er”")).toBeVisible();
  await expect(dialog.getByText("U", { exact: true })).toBeVisible();
  await expect(dialog.getByText("Ğ", { exact: true })).toBeVisible();
  await expect(dialog.getByText("UR", { exact: true })).toBeVisible();
  await expect(dialog.getByText(MEANING)).toBeVisible();

  // The rows explain, they never play. Closing is the only thing in here that
  // is pressable.
  await expect(dialog.getByRole("button")).toHaveCount(1);
  await expect(dialog.getByRole("button", { name: "close" })).toBeVisible();
});

test("clicking a dialog row starts nothing", async ({ page }) => {
  await page.goto("/");
  await pronunciationLine(page).click();

  const dialog = page.getByRole("dialog");
  for (const segment of ["U", "Ğ", "UR"]) {
    await dialog.getByText(segment, { exact: true }).click();
  }

  await expect(playingState(page)).toHaveText("");
  await expect(dialog).toBeVisible();
});

test("a backdrop click closes the dialog and gives focus back", async ({
  page,
}) => {
  await page.goto("/");
  await pronunciationLine(page).click();
  await expect(page.getByRole("dialog")).toBeVisible();

  await page.mouse.click(20, 20);

  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(pronunciationLine(page)).toBeFocused();
});

test("the dialog fades and shrinks on the way out", async ({ page }) => {
  await page.goto("/");
  await pronunciationLine(page).click();
  // Settled, not merely visible. Close it mid-entrance and the transition
  // retargets from wherever it had got to, which is nothing to film.
  await expect(page.getByRole("dialog")).toHaveCSS("opacity", "1");

  const frames = await filmDialogExit(page);

  expect(frames.filter(stillMoving).length).toBeGreaterThan(0);
  // The way out retraces the way in: it shrinks as well as fades.
  expect(frames.some((frame) => !IDENTITY.includes(frame.transform))).toBe(true);
  expect(frames.at(-1)?.display).toBe("none");
});

test("the dialog still fades out under reduced motion, without moving", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await pronunciationLine(page).click();
  // Settled, not merely visible. Close it mid-entrance and the transition
  // retargets from wherever it had got to, which is nothing to film.
  await expect(page.getByRole("dialog")).toHaveCSS("opacity", "1");

  const frames = await filmDialogExit(page);

  expect(frames.filter(stillMoving).length).toBeGreaterThan(0);
  expect(frames.every((frame) => IDENTITY.includes(frame.transform))).toBe(true);
  expect(frames.at(-1)?.display).toBe("none");
});

test("the dialog is reachable and dismissable by keyboard alone", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator("body").click({ position: { x: 5, y: 5 } });

  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(pronunciationLine(page)).toBeFocused();
  await page.keyboard.press("Space");

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("UR", { exact: true })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(pronunciationLine(page)).toBeFocused();
});

test("tab reaches every control on the first screen", async ({ page }) => {
  await page.goto("/");
  await page.locator("body").click({ position: { x: 5, y: 5 } });

  await page.keyboard.press("Tab");
  await expect(hero(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(pronunciationLine(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(nativeControl(page)).toBeFocused();
});

async function transformWhilePressed(page: Page) {
  const box = (await hero(page).boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(250); // let the 160ms transition settle
  const transform = await hero(page).evaluate(
    (element) => getComputedStyle(element).transform,
  );
  await page.mouse.up();
  return transform;
}

test("pressing a control dips it", async ({ page }) => {
  await page.goto("/");

  expect(await transformWhilePressed(page)).toBe(
    "matrix(0.98, 0, 0, 0.98, 0, 0)",
  );
});

test("pressing a control does not dip it under reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  expect(await transformWhilePressed(page)).toBe("none");
});

test("both clips are served", async ({ request }) => {
  for (const clip of ["ugur-english", "ugur-turkish"]) {
    const response = await request.get(`/audio/${clip}.mp3`);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("audio/mpeg");
  }
});

test("the mascot sprite is served", async ({ request }) => {
  const response = await request.get("/mascot/ugur-mascot-climb-sprites.png");

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
});
