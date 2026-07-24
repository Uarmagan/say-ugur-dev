# say.ugur.dev — Technical Spec

Companion to [PRD.md](PRD.md). The PRD says what the site does. This spec says how we build it.

## Stack

- **Vite + React + TypeScript.** The page is one screen, but its state (which clip plays, dialog open) is easier to hold in React than in hand-rolled DOM code. React also keeps the door open for the "your turn" coach later.
- **Tailwind CSS v4** via the Vite plugin. One stylesheet, `src/styles.css`, holds the `@import "tailwindcss"` line and the `@theme` block with the palette and type scale as tokens. Everything else is utility classes in the components. The stylesheet also holds what Tailwind has no variant for: the dialog's `@starting-style` entrance, its `::backdrop`, and the `allow-discrete` steps that give it an exit.
- **Cloudflare Workers static assets** for hosting. An assets-only Worker, no server code. The domains already sit on Cloudflare.
- **No backend, no database, no analytics beyond Cloudflare's cookie-free Web Analytics** (optional, off by default).

## Repo layout

```
say-ugur-dev/
  PRD.md
  SPEC.md
  index.html
  src/
    main.tsx
    App.tsx
    components/       # NameHero, NativeControl, PronunciationDialog
    audio/
      player.ts       # playback manager (framework-free module)
      clips.ts        # clip manifest
      usePlayerState.ts
    styles.css
  public/
    audio/            # final picked clips, committed
      ugur-turkish.mp3
      ugur-english.mp3
      oo-slow.mp3
      er-quick.mp3
    fonts/
    flag-tr.svg
    og.png
  scripts/
    generate-clips.ts # dev-time Gemini TTS batch generator
    takes/            # raw candidate takes, gitignored
  wrangler.jsonc
```

## Hosting and domains

- One Worker with `assets = { directory = "dist" }` and no fetch handler.
- Custom domain: `say.ugur.dev`. That is the canonical origin.
- `ugur.dev` (and `www.ugur.dev`) get a Cloudflare redirect rule: 301 to `https://say.ugur.dev`. A redirect keeps one canonical URL for sharing and search instead of serving the site twice.
- Deploys run through Workers Builds on push to `main`. No GitHub Actions needed.
- Cache: default asset caching. Audio files get content-hashed names via Vite only if we move them into `src`; since they live in `public/`, we bump filenames by hand on the rare re-record. Acceptable — the clips change almost never.

## Audio pipeline

All generation happens on the dev machine. Nothing generates at runtime, per the PRD.

1. `scripts/generate-clips.ts` calls Gemini 3.1 Flash TTS with the style-prompt-plus-respelling recipe from the PRD. It takes a clip id, generates N takes, and writes them to `scripts/takes/` with numbered names.
2. Listen, pick the best take per clip.
3. Post-process the picked set in one ffmpeg pass: `loudnorm`, mono downmix, trim silence at head and tail, encode MP3 (48 kbps mono — voice, files land well under 30 KB).
4. Copy finals into `public/audio/` and commit.

The script needs `GEMINI_API_KEY` from the environment. The key never appears in the repo or the deployed site. MP3 only — every browser plays it, and dual formats buy nothing at these file sizes.

## Playback

`src/audio/player.ts` owns one `HTMLAudioElement` per clip in the manifest — two today, four when the segment clips land — created and preloaded on first user interaction with the page. Total audio is under ~100 KB, so full preload is fine.

`App` hooks `preload()` to pointer-move, pointer-down, and focus. Pointer-move is the one that matters: a visitor's cursor crosses the page for hundreds of milliseconds before it reaches the name, and on a page whose product is a sound, that walk is the only free time there is to fetch in. Waiting for the click means the first press answers with silence. `preload()` returns on a boolean after its first call, so the repeats cost nothing, and a visitor who never moves a pointer still downloads no audio.

Rules:

- One clip at a time. Starting a clip pauses and rewinds any other.
- The module exposes `preload()`, `play(clipId)`, `stop()`, plus the `useSyncExternalStore` pair: `subscribe(onChange)` (zero-arg notifier, returns unsubscribe) and `getState()` returning `{ playing: ClipId | null }`. `getState` must return a reference-stable value between changes.
- `currentTime` stays out of the reactive state on purpose — it changes every frame and would re-render subscribers at 60fps. `getCurrentTime()` reads it outside the store. Nothing in the page calls it now that the sync experiment is cut, but the tests do: it is the only way to prove a clip is genuinely running.
- React consumes the pair through `src/audio/usePlayerState.ts`, one small `useSyncExternalStore` hook. Component state is derived from the player, never duplicated — no `useEffect` bookkeeping.

Contract details settled while building it:

- `play()` on the clip already playing restarts it from 0 and sends no notification, because the state did not change.
- `preload()` runs once and does nothing after that. `load()` aborts playback in flight, and callers hook `preload()` to every first-interaction event they can find.
- A rejected `play()` — autoplay refusal, load failure — clears the playing state. A generation token stops a stale rejection or a queued `ended` event from clearing a newer playback.
- After a clip ends on its own, `getCurrentTime()` reports its duration until the next `play()` or `stop()`.

## Design tokens

The "Still" palette replaces the warm one in the `@theme` block of `src/styles.css`:

| Token | Value | Use |
| --- | --- | --- |
| `--color-background` | `#1a1a19` | the page ground |
| `--color-text` | `#ecebe6` | the name and primary text |
| `--color-muted` | `#8f8d86` | the pronunciation line, dialog body text |
| `--color-rule` | `#2f2f2d` | hairlines |
| `--color-surface` | `#232322` | the dialog panel |
| `--color-accent` | `#9db8c6` | playing state, focus rings |

`--text-display` grows to 7.5rem at the `md` breakpoint for the hero. The hero is Lora Hero 600, everything else the system sans.

Tracking and leading are bound to the size token, not set on the component: `--text-hero` carries `line-height: 1` and `letter-spacing: -0.025em`, `--text-display` carries `1.05` and `-0.015em`, and `--text-sm` carries `0.005em`. Type wants tighter spacing as it grows and looser as it shrinks, so one fixed value is wrong somewhere. Before this, the hero inherited the body's 1.5 line height — 120 px of name in a 180 px box — and the gap under it was 60 px of accidental leading. The row below now sets that space itself, `mt-12` rising to `mt-16` at `md`.

Press feedback lives in one place: a `.press` class in the stylesheet. The dip goes in over 90 ms and comes out over 160 ms on `cubic-bezier(0.23, 1, 0.32, 1)` — a press should feel caught the moment the finger lands and let go a little more slowly. The release stops at 160 ms: past that it reads as lag, and scaled text is rasterised at its pre-transform size, so the hero sits soft for however long the release runs. Depth is a `--press-scale` variable, `0.98` by default: scale is a ratio, so one value moves the 120 px hero by 2 px and an 18 px glyph by a third of that. The two small controls set `0.94`. Under `prefers-reduced-motion` the movement drops and the color transition stays. One class rather than a repeated utility string, so the reduced-motion carve-out cannot be forgotten on a new control.

## Frontend behavior

- **App** centres everything in a `min-h-svh` column. Not `min-h-screen`: that compiles to `100vh`, and on a phone `100vh` is the viewport measured with the address bar hidden, so the page comes out taller than the visible area and scrolls for no reason. `svh` is the height with the bar showing, so the screen always fits, and because nothing scrolls the bar never hides and the centred content never shifts. No test guards this — a headless viewport resolves `vh` and `svh` to the same number, so the test would pass either way, and a test that cannot fail is worse than none.
- **NameHero** renders `Uğur` as one `<button>`, not three segments. Clicking it plays `ugur-english`, the guide. Clicking it while it plays stops it. The letters carry no underline, no glow, and no per-letter behavior.
- **NativeControl**: a small `<button>` holding `public/flag-tr.svg` and a speaker glyph, both `aria-hidden`, with `aria-label="Hear it natively, in Turkish"` and `aria-pressed` tracking playback. It plays `ugur-turkish`, and a `data-playing` attribute drives the accent color on the glyph through `group-data-[playing]:` variants. This is the page's one icon-only control (see Accessibility).
- **Status**: a `role="status"` region in `App`, `sr-only`, holding "playing the guide…" or "playing in Turkish…". Screen readers hear which clip started. Nothing is printed on the first screen (see Accessibility).
- **PronunciationDialog**: the muted, dotted-underline "see the pronunciation" button opens a native `<dialog>` through `showModal()`. It holds a `sounds like "oo-er", like "Uber" without the b` header, where the guide, the anchor word, and the dropped letter take `text-text` against the muted line, a row per part of the name, and the meaning line at the foot behind a hairline. Escape, a click on the backdrop, and a muted × at the top right all dismiss it. The close started as a line of instruction text and became a button: reading "tap outside to close" still leaves the visitor doing something the panel never hinted at, and without it the panel holds nothing to press, so there is nothing to tab to and nothing that looks like a way out. Escape means nothing to a thumb. The × is drawn as an SVG rather than set as a character, because the glyph's weight and centring move with the typeface, and this way it matches the speaker's stroke on the first screen. It is the page's second icon-only control (see Accessibility).

  The header takes `text-wrap: balance` and the row notes take `text-wrap: pretty`. Left alone the header dropped a lone `b` onto its own line at 390 px, and a note that strands its last word reads as a fourth segment in a panel built out of single letters on their own lines. Focus moves into the dialog on open, stays trapped inside it, and returns to the trigger on close.

  The component holds no state and needs no `useEffect`. The `<dialog>` is always mounted and open or closed is the browser's business: the trigger calls `showModal()` on a ref, the backdrop handler calls `close()`. Rendering it behind a flag would take the element away mid-fade and leave focus on `<body>`.

  It enters over 200 ms — opacity plus `scale(0.96)` from `@starting-style` — and leaves the same way in 140 ms, because by then the visitor has decided and is waiting. Transitioning `display` and `overlay` with `allow-discrete` is what holds the panel in the top layer long enough for the exit to be seen. `--dialog-scale` carries the movement, and `prefers-reduced-motion` sets it to `1`, which leaves the fade intact both ways. Origin stays centred: the trigger sits about three-quarters of the way down the panel, behind it rather than beside it, so there is no edge for it to grow out of.

  The exit is Chromium-only, by measurement. WebKit supports `transition-behavior: allow-discrete` and `@starting-style` — the entrance animates there — but not the `overlay` property, so a closed dialog leaves the top layer at once and there is nothing left to fade. Safari gets the entrance and an instant close, which is what every browser did before. The alternative is dropping `showModal()` for a plain fixed element, which would cost the focus trap, Escape, and focus restoration to buy an exit on one engine. Not worth it.

  Nothing needs `pointer-events` guarding while the panel fades. Checked in both engines: a closed `<dialog>` leaves the hit-testing top layer immediately, so even with the box still painted over the middle of the page, `elementFromPoint` returns the controls underneath from the first frame and a click straight after closing lands where the visitor aimed.
- **Dialog rows**: three plain rows, no controls. U reads `slow "oo", held long`, Ğ reads "no sound of its own — it just stretches the u", UR reads `quick "er"`. None of them plays anything. A row labelled `slow "oo"` could only play the full guide while the segment clips stay deferred, and a control that plays the wrong sound is worse than a row that explains. The name is the play control. If `oo-slow` and `er-quick` ever get recorded, the U and UR rows can become buttons then.

The mode toggle is gone. Two controls each own one clip, so nothing holds a "current mode" — `MODE_CLIP` lost its last caller and left the manifest with it. `segmentClip()` and the phasing fallback went the same way when the dialog rows stopped playing, so `clips.ts` is now just the manifest and its `ClipId` type.

## Accessibility

- The first screen has three controls: the name, the pronunciation line, and the native control. The dialog adds a fourth, its ×. All four are real `<button>`s.
- Two of the four are icon-only, which is two more than the rule allows, so both are recorded here rather than left to be rediscovered. Each carries an `aria-label` and a focus ring.
  - **The native control** — the "Still" design asked for a flag and a speaker rather than a labeled toggle. It also takes `aria-pressed`. Give it a short visible label and the exception disappears.
  - **The dialog's ×** — a word reads plainer and needs no exception, and the dev picked the ×. The label is `Close`.
- Keyboard: natural tab order, Enter and Space work for free on real buttons, `:focus-visible` styles. The dialog takes focus on open, returns it on close, and closes on Escape. Every dismissal goes through `close()`, and the element is never unmounted — unmount an open `<dialog>` and the browser never restores focus, which drops it on `<body>`.
- Playing state is color on the native control plus an `sr-only` `role="status"` announcement. The build produced a visible "playing…" line and the dev cut it — on a page holding three things it read as clutter. The trade: a sighted visitor who cannot hear gets color alone on the native control, and nothing on the hero. Two ways out if that stops being acceptable — print the status line, or give the speaker glyph a shape change while playing.
- `prefers-reduced-motion` is honored in the stylesheet, on both moving things: the `.press` dip and the dialog entrance.
- No hover-only features. Hover only ever brightens what click and focus already reach.

## Fonts

The hero uses self-hosted Lora WOFF2 files under the renamed family "Lora Hero." Subset them to basic Latin plus Turkish letters. The subset must include Ğ/ğ (U+011E, U+011F) or the hero breaks.

## Performance budget

- Under 150 KB transferred on first paint (HTML + CSS + JS + font), audio excluded.
- Audio preloads lazily after first interaction, ~100 KB total.
- No third-party requests. Everything ships from the Worker.

## Testing

- Playwright is the only harness. `tests/player.spec.ts` already drives the player contract in a real browser: Vite serves the module, Chromium plays the committed clips.
- The page suite covers: the page loads, the name plays the guide, the native control plays the Turkish clip, starting one clip takes over from the other, the dialog opens and closes by keyboard alone, a backdrop click closes it and hands focus back, the dialog's only control is its close and clicking a row starts nothing, every control is keyboard-reachable, press feedback dips and stops dipping under reduced motion, the dialog fades and shrinks on the way out and still fades without moving under reduced motion, and the clip files return 200.
- The two exit tests film the close with `requestAnimationFrame` inside the page and assert on the frames. A retrying matcher cannot do that job: `toBeHidden` waits the fade out and passes just as happily on an exit that never runs. They also wait for `opacity: 1` before closing, not merely for the panel to be visible — close it mid-entrance and the transition retargets from wherever it had reached, which leaves nothing to film.
- Clip quality stays a human check (the PRD's Turkish-speaker sign-off). No audio assertions in CI.

## Out of scope

Matches the PRD's non-goals. Additionally out of scope here: SSR, service worker/offline, i18n framework, state libraries, component libraries.
