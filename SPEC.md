# say.ugur.dev: Technical Spec

Companion to [PRD.md](PRD.md). The PRD says what the site does. This spec says how we build it.

## Stack

- **Vite + React + TypeScript.** The page is one screen, but its state (which clip plays, dialog open) is easier to hold in React than in hand-rolled DOM code. React also keeps the door open for the "your turn" coach later.
- **Tailwind CSS v4** via the Vite plugin. One stylesheet, `src/styles.css`, holds the `@import "tailwindcss"` line and the `@theme` block with the palette and type scale as tokens. Everything else is utility classes in the components. The stylesheet also holds what Tailwind has no variant for or what needs one definition rather than a repeated utility string: the `.press` dip, the `.tap` touch target, the dialog's `@starting-style` entrance, its `::backdrop`, the `allow-discrete` steps that give it an exit, and the mascot's keyframes.
- **Cloudflare Workers static assets** for hosting. An assets-only Worker, no server code. The domains already sit on Cloudflare.
- **No backend, no database, no analytics beyond Cloudflare's cookie-free Web Analytics** (optional, off by default).

## Repo layout

```
say-ugur-dev/
  README.md
  LICENSE            # MIT, code only
  PRD.md
  SPEC.md
  CONTEXT.md         # the glossary
  CLAUDE.md          # notes for coding agents
  index.html
  src/
    main.tsx
    App.tsx
    styles.css
    components/
      NameHero.tsx
      NativeControl.tsx
      PronunciationDialog.tsx
      NameMascot.tsx
    audio/
      player.ts      # playback manager (framework-free module)
      clips.ts       # clip manifest
      usePlayerState.ts
  public/
    audio/           # final picked clips, committed
      ugur-turkish.mp3
      ugur-english.mp3
    fonts/
      hero-serif-400.woff2
      hero-serif-600.woff2
      OFL.txt
    mascot/
      ugur-mascot-climb-sprites.png
    flag-tr.svg
    og.png
    _headers         # CSP and the other security headers
  scripts/
    subset-lora.py         # builds the font subsets, run by hand
    font-requirements.txt  # pinned fontTools and Brotli
    generate-og.mjs        # draws public/og.png with Playwright
    takes/                 # raw TTS output, gitignored
  tests/
    player.spec.ts
    page.spec.ts
    smoke.spec.ts
  wrangler.jsonc
```

The segment clips `oo-slow.mp3` and `er-quick.mp3` are deferred, so `public/audio/` holds two files, not four.

## Hosting and domains

- One Worker with `assets = { directory = "dist" }` and no fetch handler.
- Custom domain: `say.ugur.dev`. That is the canonical origin.
- `ugur.dev` (and `www.ugur.dev`) get a Cloudflare redirect rule: 301 to `https://say.ugur.dev`. A redirect keeps one canonical URL for sharing and search instead of serving the site twice.
- Deploys run through Workers Builds on push to `main`. No GitHub Actions needed.
- `public/_headers` sets the response headers Workers Assets serves: a Content Security Policy pinned to `'self'` for every directive, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`. The policy is strict because the site earns it. Nothing here loads from a third party, so `default-src 'self'` costs nothing and turns the "no third-party requests" rule into something the browser enforces.
- Cache: default asset caching. Audio files get content-hashed names via Vite only if we move them into `src`; since they live in `public/`, we bump filenames by hand on the rare re-record. Acceptable: the clips change almost never.

## Audio pipeline

All generation happened on the dev machine. Nothing generates at runtime, per the PRD.

What shipped, measured off the committed files:

- `ugur-english.mp3` is 4,615 bytes and `ugur-turkish.mp3` is 3,832 bytes. Both are mono MP3 at 48 kbps and 22.05 kHz, 0.67 s and 0.53 s long, both at −16.4 LUFS integrated.
- `scripts/takes/` holds the source of each: `ugur-english-original.wav` and `ugur-turkish-original.wav`, mono 22.05 kHz PCM, 1.32 s and 1.08 s, at −17.0 and −16.7 LUFS. The takes are gitignored, so a clone gets the clips and not their sources.

Those numbers show what post-processing did: silence trimmed off both ends, since each WAV runs about twice as long as its MP3, loudness pulled to −16 and matched across the pair, mono, MP3 at 48 kbps. The sample rate never changed, so the takes came out of TTS at 22.05 kHz.

Three things the repo does not record. **The owner has to confirm these before anyone re-records a clip.**

- No generation script was committed. An earlier draft of this spec described `scripts/generate-clips.ts` calling Gemini 3.1 Flash TTS with a clip id and a take count. It never landed. Nothing in the repo makes a TTS call, so the recipe in the PRD, a style prompt plus a respelling, one call per clip, several takes picked by ear, is the whole surviving account of that step and it cannot be replayed from here.
- One take per clip survives, each named `-original`. Whether several takes were generated and the keeper renamed, or one was generated and used, is not recorded.
- The exact ffmpeg invocation is gone. The measurements fit `loudnorm` plus a silence trim, but the flags are not written down anywhere.

If a clip has to be redone, rebuild the generation step first and commit the script this time, so the next run leaves a trail.

Any API key stays out of the repo and out of the deployed site. MP3 only: every browser plays it, and dual formats buy nothing at these file sizes.

## Playback

`src/audio/player.ts` owns one `HTMLAudioElement` per clip in the manifest, two today and four when the segment clips land, created and preloaded on first user interaction with the page. The two clips together are under 9 KB, so preloading the lot costs nothing.

`App` hooks `preload()` to pointer-move, pointer-down, and focus. Pointer-move is the one that matters: a visitor's cursor crosses the page for hundreds of milliseconds before it reaches the name, and on a page whose product is a sound, that walk is the only free time there is to fetch in. Waiting for the click means the first press answers with silence. `preload()` returns on a boolean after its first call, so the repeats cost nothing, and a visitor who never moves a pointer still downloads no audio.

Rules:

- One clip at a time. Starting a clip pauses and rewinds any other.
- The module exposes `preload()`, `play(clipId)`, `stop()`, plus the `useSyncExternalStore` pair: `subscribe(onChange)` (zero-arg notifier, returns unsubscribe) and `getState()` returning `{ playing: ClipId | null }`. `getState` must return a reference-stable value between changes.
- `currentTime` stays out of the reactive state on purpose: it changes every frame and would re-render subscribers at 60fps. `getCurrentTime()` reads it outside the store. Nothing in the page calls it now that the sync experiment is cut, but the tests do: it is the only way to prove a clip is genuinely running.
- React consumes the pair through `src/audio/usePlayerState.ts`, one small `useSyncExternalStore` hook. Component state is derived from the player, never duplicated. No `useEffect` bookkeeping.

Contract details settled while building it:

- `play()` on the clip already playing restarts it from 0 and sends no notification, because the state did not change.
- `preload()` runs once and does nothing after that. `load()` aborts playback in flight, and callers hook `preload()` to every first-interaction event they can find.
- A rejected `play()`, from an autoplay refusal or a load failure, clears the playing state. A generation token stops a stale rejection or a queued `ended` event from clearing a newer playback.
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

The hero swaps tokens rather than growing one: `NameHero` sets `text-display` (4rem) and `md:text-hero` (7.5rem). One token growing at a breakpoint would carry its tracking and leading up with it, and those belong to the size. The hero is Hero Serif 600, everything else the system sans.

Tracking and leading are bound to the size token, not set on the component: `--text-hero` carries `line-height: 1` and `letter-spacing: -0.025em`, `--text-display` carries `1.05` and `-0.015em`, and `--text-sm` carries `0.005em`. Type wants tighter spacing as it grows and looser as it shrinks, so one fixed value is wrong somewhere. Before this, the hero inherited the body's 1.5 line height, 120 px of name in a 180 px box, and the gap under it was 60 px of accidental leading. The row below now sets that space itself, `mt-10` rising to `mt-11` at `md`.

Press feedback lives in one place: a `.press` class in the stylesheet. The dip goes in over 90 ms and comes out over 160 ms on `cubic-bezier(0.23, 1, 0.32, 1)`: a press should feel caught the moment the finger lands and let go a little more slowly. The release stops at 160 ms: past that it reads as lag, and scaled text is rasterised at its pre-transform size, so the hero sits soft for however long the release runs. Depth is a `--press-scale` variable, `0.98` by default: scale is a ratio, so one value moves the 120 px hero by 2 px and an 18 px glyph by a third of that. Three controls override it. The pronunciation line and the native control take `0.94`, and the dialog's close, the smallest target on the page, takes `0.9`. Under `prefers-reduced-motion` the movement drops and the color transition stays. One class rather than a repeated utility string, so the reduced-motion carve-out cannot be forgotten on a new control.

`.tap` is the stylesheet's second shared class, and it goes on the same three small controls. Each is only as tall as its own text and a thumb needs 44 px. Growing the box would push the row apart and drag the focus ring out with it, so the hit area grows on an `::after` instead and the box stays the size of the label.

## Frontend behavior

- **App** centres everything in a `min-h-svh` column. Not `min-h-screen`: that compiles to `100vh`, and on a phone `100vh` is the viewport measured with the address bar hidden, so the page comes out taller than the visible area and scrolls for no reason. `svh` is the height with the bar showing, so the screen always fits, and because nothing scrolls the bar never hides and the centred content never shifts. No test guards this. A headless viewport resolves `vh` and `svh` to the same number, so the test would pass either way, and a test that cannot fail is worse than none.
- **NameHero** renders `Uğur` as one `<button>`, not three segments. Clicking it plays `ugur-english`, the guide. Clicking it while it plays stops it. The letters carry no underline, no glow, and no per-letter behavior.
- **NativeControl**: a small `<button>` holding `public/flag-tr.svg` and a speaker glyph, both `aria-hidden`, with `aria-label="Hear it natively, in Turkish"` and `aria-pressed` tracking playback. It plays `ugur-turkish`, and a `data-playing` attribute drives the accent color on the glyph through `group-data-[playing]:` variants. This is the page's one icon-only control (see Accessibility).
- **Status**: a `role="status"` region in `App`, `sr-only`, holding "playing the guide…" or "playing in Turkish…". Screen readers hear which clip started. Nothing is printed on the first screen (see Accessibility).
- **PronunciationDialog**: the muted, dotted-underline "see the pronunciation" button opens a native `<dialog>` through `showModal()`. It holds a `sounds like "oo-er", like "Uber" without the b` header, where the guide, the anchor word, and the dropped letter take `text-text` against the muted line, a row per part of the name, and the meaning line at the foot behind a hairline. Escape, a click on the backdrop, and a muted × at the top right all dismiss it. The close started as a line of instruction text and became a button: reading "tap outside to close" still leaves the visitor doing something the panel never hinted at, and without it the panel holds nothing to press, so there is nothing to tab to and nothing that looks like a way out. Escape means nothing to a thumb. The × is drawn as an SVG rather than set as a character, because the glyph's weight and centring move with the typeface, and this way it matches the speaker's stroke on the first screen. It is the page's second icon-only control (see Accessibility).

  The header takes `text-wrap: balance` and the row notes take `text-wrap: pretty`. Left alone the header dropped a lone `b` onto its own line at 390 px, and a note that strands its last word reads as a fourth segment in a panel built out of single letters on their own lines. Focus moves into the dialog on open, stays trapped inside it, and returns to the trigger on close.

  The component holds no state and needs no `useEffect`. The `<dialog>` is always mounted and open or closed is the browser's business: the trigger calls `showModal()` on a ref, the backdrop handler calls `close()`. Rendering it behind a flag would take the element away mid-fade and leave focus on `<body>`.

  It enters over 200 ms, opacity plus `scale(0.96)` from `@starting-style`, and leaves the same way in 140 ms, because by then the visitor has decided and is waiting. Transitioning `display` and `overlay` with `allow-discrete` is what holds the panel in the top layer long enough for the exit to be seen. `--dialog-scale` carries the movement, and `prefers-reduced-motion` sets it to `1`, which leaves the fade intact both ways. Origin stays centred: the trigger sits about three-quarters of the way down the panel, behind it rather than beside it, so there is no edge for it to grow out of.

  The exit is Chromium-only, by measurement. WebKit supports `transition-behavior: allow-discrete` and `@starting-style`, so the entrance animates there. It does not support the `overlay` property, so a closed dialog leaves the top layer at once and there is nothing left to fade. Safari gets the entrance and an instant close, which is what every browser did before. The alternative is dropping `showModal()` for a plain fixed element, which would cost the focus trap, Escape, and focus restoration to buy an exit on one engine. Not worth it.

  Nothing needs `pointer-events` guarding while the panel fades. Checked in both engines: a closed `<dialog>` leaves the hit-testing top layer immediately, so even with the box still painted over the middle of the page, `elementFromPoint` returns the controls underneath from the first frame and a click straight after closing lands where the visitor aimed.
- **Dialog rows**: three plain rows, no controls. U reads `slow "oo", held long`, Ğ reads "no sound of its own: it just stretches the u", UR reads `quick "er"`. None of them plays anything. A row labelled `slow "oo"` could only play the full guide while the segment clips stay deferred, and a control that plays the wrong sound is worse than a row that explains. The name is the play control. If `oo-slow` and `er-quick` ever get recorded, the U and UR rows can become buttons then.
- **NameMascot**: an `<aside>` fixed in the bottom right corner, holding a speech bubble and one `div` for the sprite. It takes no props, holds no state, and runs no JavaScript. CSS drives the whole thing off a 64 KB sprite sheet in `public/mascot/`.

  Why it is there at all: the first screen says nothing about the name being the play button, and the bubble says it in five words. The PRD's visual direction records the call.

  The sheet is 16 frames wide, so `background-size: 1600% 100%` and `steps(15, end)` walk it end to end, and `image-rendering: pixelated` keeps the edges hard while the block scales between `6.5rem` and `9.2rem`. The block reveals at 1 s, climbs over 2.1 s, points from 3.1 s, and the bubble pops at 3.2 s with its five words fading in 150 ms apart. The point keyframes restate the base frame at 54% because `step-end` holds each value until the next keyframe, and without that restatement the blink would run to 100%.

  It blinks once and stops. Blinking content that runs past five seconds has to be stoppable under WCAG 2.2.2, and a blink looping in the corner never lets the eye settle, so a single 3.2 s cycle avoids both. The sprite is `aria-hidden` and the whole block takes `pointer-events: none`, so there is nothing here to reach and nothing lost by not reaching it. The bubble text is real text and a screen reader reads it in order.

  `prefers-reduced-motion` cancels every animation in the block and sets the end state by hand: container opaque, bubble and words visible and untransformed, sprite parked on the pointing frame. The container has to be named in that list. Leave it out and everything inside freezes at its end state while the mascot itself still fades in a second later.

The mode toggle is gone. Two controls each own one clip, so nothing holds a "current mode". `MODE_CLIP` lost its last caller and left the manifest with it. `segmentClip()` and the phasing fallback went the same way when the dialog rows stopped playing, so `clips.ts` is now just the manifest and its `ClipId` type.

## Accessibility

- The first screen has three controls: the name, the pronunciation line, and the native control. The dialog adds a fourth, its ×. All four are real `<button>`s.
- Two of the four are icon-only, which is two more than the rule allows, so both are recorded here rather than left to be rediscovered. Each carries an `aria-label` and a focus ring.
  - **The native control**: the "Still" design asked for a flag and a speaker rather than a labeled toggle. It also takes `aria-pressed`. Give it a short visible label and the exception disappears.
  - **The dialog's ×**: a word reads plainer and needs no exception, and the dev picked the ×. The label is `Close`.
- Keyboard: natural tab order, Enter and Space work for free on real buttons, `:focus-visible` styles. The dialog takes focus on open, returns it on close, and closes on Escape. Every dismissal goes through `close()`, and the element is never unmounted. Unmount an open `<dialog>` and the browser never restores focus, which drops it on `<body>`.
- Playing state is color on the native control plus an `sr-only` `role="status"` announcement. The build produced a visible "playing…" line and the dev cut it. On a page holding three things it read as clutter. The trade: a sighted visitor who cannot hear gets color alone on the native control, and nothing on the hero. Two ways out if that stops being acceptable: print the status line, or give the speaker glyph a shape change while playing.
- The mascot adds no exception, because it is not a control. Its sprite is `aria-hidden`, the block takes `pointer-events: none`, and its bubble is text a screen reader reads in order. It blinks once instead of looping, which keeps it clear of WCAG 2.2.2.
- `prefers-reduced-motion` is honored in the stylesheet, on every moving thing: the `.press` dip, the dialog entrance and exit, and the mascot.
- No hover-only features. Hover only ever brightens what click and focus already reach.

## Fonts

The hero uses self-hosted WOFF2 subsets of Lora under the family name **Hero Serif**, about 12 KB per weight. `scripts/subset-lora.py` builds them offline and they are committed like the clips: generated once, checked in, never built at runtime.

The rename is not taste, the licence demands it. Lora ships under the SIL OFL with "Lora" as a Reserved Font Name, a subset counts as a Modified Version, and OFL FAQ 5.4 rules out reusing any whole word from the reserved name. That is why the earlier "Lora Hero" was wrong too, and why the new name borrows nothing. What the licence requires us to keep, we keep: name IDs 0, 13 and 14 carry Lora's copyright line, its OFL declaration and the licence URL, and they stay in the shipped files. `public/fonts/OFL.txt` ships the full licence text beside them. Cyreal's trademark in name ID 7 sits outside the licence and comes out.

The script pins what it fetches: Lora v3.021 from cyrealtype, by URL and SHA-256, and the licence text the same way. It instances the variable font at 400 and 600, subsets each to basic Latin (U+0020–007E) plus the twelve Turkish letters, keeps `kern`, `liga`, `ccmp`, `mark` and `mkmk`, then checks its own output. It refuses to write a file missing Ğ/ğ (U+011E, U+011F) or carrying any family name but Hero Serif. Without those two codepoints the hero breaks.

Running it needs a Python environment: `pip install -r scripts/font-requirements.txt` (fontTools and Brotli, both pinned), then `python scripts/subset-lora.py`. It downloads from the network.

## Performance budget

- Under 150 KB transferred on first paint, audio excluded. The mascot sprite counts, so the ceiling covers HTML, CSS, JS, the preloaded font and the sheet. A visitor pays for that image on the first load whether or not the number admits it.
- Measured on the current build: about 79 KB for the page itself. Gzipped JS 61 KB, gzipped CSS 5 KB, gzipped HTML under 1 KB, and the preloaded 600-weight font 12 KB.
- The 64 KB mascot sheet fetches on the same load, which puts a cold visit at about 143 KB. Under 10 KB of room left. Anything new that paints has to earn its bytes against that.
- Audio preloads lazily after first interaction. The two clips together are under 9 KB, not the ~100 KB an earlier draft budgeted for.
- No third-party requests. Everything ships from the Worker.

## Testing

- Playwright is the only harness, Chromium only. Three files, 31 tests.
- `tests/player.spec.ts` drives the player contract in a real browser: Vite serves the module, Chromium plays the committed clips. It covers play and notify, `getCurrentTime()` idle and rising, the state clearing when a clip ends, `stop()` rewinding, `preload()` buffering and never cutting a running clip short, a restart straight after `stop()`, one clip taking over from another, `getState()` staying reference-stable between changes, and unsubscribe.
- `tests/page.spec.ts` drives the page the way a visitor drives it, reading playback off the status region rather than off the module: the first screen holds the name, one line and the native control, the name plays the guide, the native control plays the Turkish clip, starting one clip takes over from the other, clicking the name again stops it, the dialog opens and closes by keyboard alone, a backdrop click closes it and hands focus back, the dialog's only control is its close and clicking a row starts nothing, every control is keyboard-reachable, press feedback dips and stops dipping under reduced motion, the dialog fades and shrinks on the way out and still fades without moving under reduced motion, and the clip files and the mascot sheet return 200.
- `tests/smoke.spec.ts` covers what ships around the page: title, description, canonical link, the Open Graph and Twitter tags, the sharing image at 1200 by 630, both font weights served as WOFF2 and reaching `loaded`, the family covering Ğ and ğ at both weights, and the hero's computed family resolving to the shipped one.
- The two exit tests film the close with `requestAnimationFrame` inside the page and assert on the frames. A retrying matcher cannot do that job: `toBeHidden` waits the fade out and passes just as happily on an exit that never runs. They also wait for `opacity: 1` before closing, not merely for the panel to be visible. Close it mid-entrance and the transition retargets from wherever it had reached, which leaves nothing to film.
- Clip quality stays a human check (the PRD's Turkish-speaker sign-off). No audio assertions in CI.

## Out of scope

Matches the PRD's non-goals. Additionally out of scope here: SSR, service worker/offline, i18n framework, state libraries, component libraries.
