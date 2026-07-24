import { expect, test } from "@playwright/test";

// Contract tests for the player module (SPEC.md "Playback"), driven against
// the real module in a real browser: Vite serves the TS source, Chromium
// plays the committed clips. Each test gets a fresh page, so a fresh module.

const PLAYER_URL = "/src/audio/player.ts";

type Player = typeof import("../src/audio/player");

test("play() makes the clip the playing state and notifies", async ({ page }) => {
  await page.goto("/");

  const result = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    const seen: (string | null)[] = [];
    player.subscribe(() => seen.push(player.getState().playing));

    player.play("ugur-english");

    return { playing: player.getState().playing, seen };
  }, PLAYER_URL);

  expect(result.playing).toBe("ugur-english");
  expect(result.seen).toEqual(["ugur-english"]);
});

test("getCurrentTime() is 0 when idle and advances while a clip plays", async ({
  page,
}) => {
  await page.goto("/");

  const result = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    const idle = player.getCurrentTime();

    player.play("ugur-english");
    await new Promise((resolve) => setTimeout(resolve, 400));

    return { idle, during: player.getCurrentTime() };
  }, PLAYER_URL);

  expect(result.idle).toBe(0);
  expect(result.during).toBeGreaterThan(0);
});

test("playing clears when the clip ends on its own", async ({ page }) => {
  await page.goto("/");

  const cleared = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    player.play("ugur-english");

    return await new Promise<boolean>((resolve) => {
      const timeout = setTimeout(() => resolve(false), 5000);
      player.subscribe(() => {
        if (player.getState().playing === null) {
          clearTimeout(timeout);
          resolve(true);
        }
      });
    });
  }, PLAYER_URL);

  expect(cleared).toBe(true);
});

test("stop() clears the playing state and rewinds", async ({ page }) => {
  await page.goto("/");

  const result = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    player.play("ugur-english");
    await new Promise((resolve) => setTimeout(resolve, 300));

    player.stop();

    return {
      playing: player.getState().playing,
      currentTime: player.getCurrentTime(),
    };
  }, PLAYER_URL);

  expect(result.playing).toBeNull();
  expect(result.currentTime).toBe(0);
});

test("preload() buffers clips so playback needs no network", async ({
  page,
}) => {
  await page.goto("/");

  const state = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    player.preload();
    return player.getState().playing;
  }, PLAYER_URL);
  expect(state).toBeNull();

  // Let the tiny local files buffer, then cut audio off the network. Only a
  // preloaded clip can still play. (import() returns the same module.)
  await page.waitForTimeout(500);
  await page.route("**/audio/*.mp3", (route) => route.abort());

  const during = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    player.play("ugur-turkish");
    await new Promise((resolve) => setTimeout(resolve, 400));
    return player.getCurrentTime();
  }, PLAYER_URL);

  expect(during).toBeGreaterThan(0);
});

test("preload() during playback never interrupts the clip", async ({
  page,
}) => {
  await page.goto("/");

  const result = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    const started = await new Promise<boolean>((resolve) => {
      // Buffering time varies with machine load, so wait for real progress
      // rather than sampling at a fixed moment.
      const deadline = setTimeout(() => resolve(false), 5000);
      const poll = setInterval(() => {
        if (player.getCurrentTime() > 0.05) {
          clearTimeout(deadline);
          clearInterval(poll);
          resolve(true);
        }
      }, 20);
      player.preload();
      player.play("ugur-english");
    });
    const before = player.getCurrentTime();

    player.preload(); // a stray pointer-down mid-playback

    await new Promise((resolve) => setTimeout(resolve, 300));
    const stillPlaying = player.getState().playing;
    const advanced = player.getCurrentTime() > before;

    const cleared = await new Promise<boolean>((resolve) => {
      const timeout = setTimeout(() => resolve(false), 5000);
      player.subscribe(() => {
        if (player.getState().playing === null) {
          clearTimeout(timeout);
          resolve(true);
        }
      });
    });

    return { started, stillPlaying, advanced, cleared };
  }, PLAYER_URL);

  expect(result).toEqual({
    started: true,
    stillPlaying: "ugur-english",
    advanced: true,
    cleared: true,
  });
});

test("restarting a clip right after stop() keeps it playing", async ({
  page,
}) => {
  await page.goto("/");

  const result = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    player.play("ugur-english");
    player.stop();
    player.play("ugur-english");

    await new Promise((resolve) => setTimeout(resolve, 300));
    return {
      playing: player.getState().playing,
      advanced: player.getCurrentTime() > 0,
    };
  }, PLAYER_URL);

  expect(result).toEqual({ playing: "ugur-english", advanced: true });
});

test("starting a clip takes over from the one already playing", async ({
  page,
}) => {
  await page.goto("/");

  const result = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    const seen: (string | null)[] = [];
    player.subscribe(() => seen.push(player.getState().playing));

    player.play("ugur-english");
    await new Promise((resolve) => setTimeout(resolve, 250));
    player.play("ugur-turkish");

    await new Promise<void>((resolve) => {
      const timeout = setTimeout(resolve, 5000);
      player.subscribe(() => {
        if (player.getState().playing === null) {
          clearTimeout(timeout);
          resolve();
        }
      });
    });
    const atClear = player.getCurrentTime();
    await new Promise((resolve) => setTimeout(resolve, 300));

    return { seen, frozen: player.getCurrentTime() === atClear };
  }, PLAYER_URL);

  expect(result.seen).toEqual(["ugur-english", "ugur-turkish", null]);
  expect(result.frozen).toBe(true);
});

test("getState() is reference-stable between changes", async ({ page }) => {
  await page.goto("/");

  const result = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    const before = player.getState();
    const beforeAgain = player.getState();

    player.play("ugur-english");

    const after = player.getState();
    const afterAgain = player.getState();

    return {
      stableWhileIdle: before === beforeAgain,
      changedOnPlay: before !== after,
      stableWhilePlaying: after === afterAgain,
    };
  }, PLAYER_URL);

  expect(result).toEqual({
    stableWhileIdle: true,
    changedOnPlay: true,
    stableWhilePlaying: true,
  });
});

test("unsubscribing stops notifications", async ({ page }) => {
  await page.goto("/");

  const seen = await page.evaluate(async (url) => {
    const player = (await import(url)) as Player;
    const notifications: (string | null)[] = [];
    const unsubscribe = player.subscribe(() =>
      notifications.push(player.getState().playing),
    );

    unsubscribe();
    player.play("ugur-english");

    return notifications;
  }, PLAYER_URL);

  expect(seen).toEqual([]);
});
