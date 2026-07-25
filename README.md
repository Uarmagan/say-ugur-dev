# say.ugur.dev

One screen that teaches you to say the Turkish name **Uğur**. Live at
[say.ugur.dev](https://say.ugur.dev).

The name itself is the play button. Press it and you hear the English guide,
"oo-er". A small flag-and-speaker control beside it plays the name in Turkish.
A quiet line, "see the pronunciation", opens a dialog that names the three
parts of the word in text and says what the name means.

Two audio clips, three controls on the first screen, no backend.

## What is on the page

- **The name.** One `<button>`, not three letters. It plays the English guide
  and stops it if you press it again.
- **The native control.** A Turkish flag and a speaker. It plays the Turkish
  clip and colors while the clip runs.
- **"see the pronunciation".** Opens a native `<dialog>`. It plays nothing.
  Inside: the fixed spelling, one row each for U, Ğ and UR, and the meaning
  line. The rows explain, they never play.
- **A pixel mascot.** It climbs the bottom right corner once on load, blinks
  once, and points at the name with a speech bubble reading "Sound on, click my
  name". It is decoration, not a control.

## How it works

Playback lives in `src/audio/player.ts`, a plain module with no React in it. It
keeps one `HTMLAudioElement` per clip, plays one clip at a time, and holds a
single piece of state: `{ playing: ClipId | null }`.

It exposes five functions:

- `preload()` builds and loads every element. It runs once and ignores later
  calls, because `load()` aborts playback already in flight.
- `play(clipId)` pauses and rewinds anything else running, then starts this
  clip from zero.
- `stop()` pauses, rewinds, and clears the state.
- `subscribe(onChange)` adds a zero-argument listener and returns the
  unsubscribe.
- `getState()` returns the state object, the same reference until the state
  actually changes.

Those last two are the pair `useSyncExternalStore` asks for, so
`src/audio/usePlayerState.ts` is one line of work:

```ts
export function usePlayerState(): PlayerState {
  return useSyncExternalStore(subscribe, getState);
}
```

Every component that cares about playback calls that hook and derives what it
needs from it. `NameHero` computes `active = playing === "ugur-english"` and
uses it for both `aria-pressed` and the click handler. `NativeControl` does the
same with the Turkish clip and drives its accent color from a `data-playing`
attribute. Nothing copies playback into `useState`, so nothing can fall out of
step, and no `useEffect` exists to keep two copies in line.

A sixth export, `getCurrentTime()`, sits outside the store on purpose. It
changes every frame while a clip runs, so holding it in the state would
re-render every subscriber at 60fps. Nothing on the page reads it. The tests do,
because a rising `currentTime` is the only proof that a clip is genuinely
playing rather than merely marked as playing.

Two details that took a round to get right:

- A rejected `play()`, from an autoplay refusal or a missing file, clears the
  playing state rather than leaving the page claiming to play. A generation
  token stops a stale rejection, or a queued `ended` event, from clearing a
  playback that started after it.
- `App` hooks `preload()` to pointer-move, pointer-down and focus. A cursor
  crosses the page for hundreds of milliseconds before it reaches the name, and
  on a page whose product is a sound, that walk is the only free time there is
  to fetch in. Wait for the click and the first press answers with silence.
  Someone who never moves a pointer downloads no audio at all.

## Stack

Vite 8, React 19, TypeScript, Tailwind CSS v4 through its Vite plugin.

No backend, no database, no router, no state library, no analytics, no
third-party request at runtime. Everything ships from one Cloudflare Worker.

Design tokens live in the `@theme` block of `src/styles.css`. Components use
Tailwind utilities. Four things live in the stylesheet instead, because Tailwind
has no variant for them or because they need one definition rather than a
repeated utility string: the press dip (`.press`), the 44px touch target that
grows on a pseudo-element (`.tap`), the dialog's `@starting-style` entrance and
`allow-discrete` exit, and the mascot.

First paint is about 79 KB over the wire: HTML, CSS and JS gzipped, plus the
preloaded 600-weight font. The 64 KB mascot sprite fetches on the same load, so
a cold visit costs roughly 143 KB against a 150 KB budget. Audio waits for the
first interaction.

## Run it

You need Node `^20.19.0 || >=22.12.0` and pnpm. The pnpm version is pinned in
`packageManager`, so Corepack picks it up.

```sh
pnpm install
pnpm dev
```

Scripts:

- `pnpm dev` starts the Vite dev server.
- `pnpm build` typechecks with `tsc --noEmit`, then builds to `dist/`.
- `pnpm preview` serves the build.
- `pnpm test` runs the Playwright suite.
- `pnpm generate:og` redraws `public/og.png`.

Before the first `pnpm test` or `pnpm generate:og`, install the browser:

```sh
pnpm exec playwright install chromium
```

Playwright keeps browsers in a cache outside the project and this repo has no
postinstall hook, so `pnpm install` will not do it for you.

`pnpm test` starts its own dev server on port 4173 with
`reuseExistingServer: false`. Stop anything already on that port first. To run
one test, use `pnpm test -g "<title>"`.

There are 31 tests in three files:

- `tests/player.spec.ts` drives the player contract in a real browser: what
  `play`, `stop`, `preload`, `subscribe` and `getState` do to each other.
- `tests/page.spec.ts` drives the page the way a visitor drives it, reading
  playback off the status region rather than off the module.
- `tests/smoke.spec.ts` checks the title, description, canonical link, Open
  Graph and Twitter tags, the OG image and its 1200 by 630 size, and that both
  font weights load and cover Ğ/ğ.

## Layout

```
say-ugur-dev/
  index.html          page shell, meta tags, font preload
  src/
    main.tsx
    App.tsx
    styles.css        @theme tokens, .press, .tap, the dialog, the mascot
    components/
      NameHero.tsx
      NativeControl.tsx
      PronunciationDialog.tsx
      NameMascot.tsx
    audio/
      player.ts       playback, framework-free
      clips.ts        the clip manifest and its ClipId type
      usePlayerState.ts
  public/
    audio/            the two committed clips
    fonts/            the WOFF2 subsets and OFL.txt
    mascot/           the sprite sheet
    flag-tr.svg
    og.png
    _headers          CSP and the other security headers
  scripts/
    subset-lora.py    builds the font subsets
    font-requirements.txt
    generate-og.mjs   draws public/og.png with Playwright
    takes/            raw TTS output, not tracked
  tests/
  wrangler.jsonc
  PRD.md              what the site does and why
  SPEC.md             how it is built
  CONTEXT.md          the words this project uses
  CLAUDE.md           notes for coding agents
```

## Audio

Two clips live in `public/audio/`, committed as static files:

- `ugur-english.mp3`, the English guide, "oo-er"
- `ugur-turkish.mp3`, the name in Turkish

Both came out of Gemini TTS. Neither is a recording of a person. Both are mono
48 kbps MP3, trimmed of silence, and sit at the same loudness (−16.4 LUFS
integrated), so neither startles after the other. Together they are under 9 KB.

Nothing generates audio during a visit, and the page never asks for a
microphone. SPEC.md records how the clips were made.

A slow "oo" and a quick "er" are deferred to a later release. Until they exist,
the dialog's U and UR rows explain those sounds in text rather than playing the
whole word as a stand-in.

## Fonts

The name is set in a subset of Lora, self-hosted as two WOFF2 files of about
12 KB each. `scripts/subset-lora.py` builds them. It downloads Lora v3.021 from
the cyrealtype repo, checks the SHA-256 of both the font and the licence,
instances the variable font at weights 400 and 600, subsets each to basic Latin
plus the twelve Turkish letters, and refuses to write a file that has lost Ğ or
ğ (U+011E, U+011F). Lose those two and the name breaks.

The subset ships under the family name **Hero Serif**. The OFL requires a new
name: "Lora" is a Reserved Font Name, and FAQ 5.4 rules out reusing any whole
word from it, so "Lora Hero" would not have done either. Lora's copyright line,
its OFL declaration and the licence URL stay in the font's name table, and the
full licence sits beside the files at `public/fonts/OFL.txt`.

To run the script:

```sh
python3 -m venv .venv
.venv/bin/pip install -r scripts/font-requirements.txt
.venv/bin/python scripts/subset-lora.py
```

It downloads from the network. You only need it if you change the subset.

## Deploy

Cloudflare Workers Builds builds and deploys on every push to `main`. There is
no manual step and no GitHub Actions workflow. `wrangler.jsonc` defines an
assets-only Worker serving `dist/`, with no fetch handler and no server code.

`say.ugur.dev` is the canonical origin. `ugur.dev` and `www.ugur.dev` return
301 to it through a Cloudflare redirect rule.

`public/_headers` sets the response headers: a Content Security Policy pinned to
`'self'` for every directive, plus `nosniff` and a referrer policy. Nothing on
the page loads from a third party, so the browser can enforce that.

## What you may reuse

The code is MIT, in [LICENSE](LICENSE). That covers `src/`, `tests/`,
`scripts/` and the build config. Take it.

The rest of the repo is not all yours to take:

- `public/fonts/` is under the SIL Open Font License 1.1, from Lora by the Lora
  Project Authors. The licence text sits beside the files.
- `public/flag-tr.svg` is the Turkish flag, drawn to its legal specification.
- `public/audio/` is off limits. The clips say one particular person's name.
- `public/mascot/` and `public/og.png` are off limits too. Personal artwork and
  branding.

If you want this for your own name, fork it and make your own clips.

## Credits

The agent skill definitions used to build this repo came from
[mattpocock/skills](https://github.com/mattpocock/skills) and
[emilkowalski/skills](https://github.com/emilkowalski/skills), both MIT.
`skills-lock.json` records which skill came from where. The skill files
themselves are not tracked here.
