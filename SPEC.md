# say.ugur.dev — Technical Spec

Companion to [PRD.md](PRD.md). The PRD says what the site does. This spec says how we build it.

## Stack

- **Vite + React + TypeScript.** The page is one screen, but its state (which clip plays, dialog open, sync experiment) is easier to hold in React than in hand-rolled DOM code. React also keeps the door open for the "your turn" coach later.
- **Tailwind CSS v4** via the Vite plugin. One stylesheet, `src/styles.css`, holds the `@import "tailwindcss"` line and the `@theme` block with the palette and type scale as tokens. Everything else is utility classes in the components. The stylesheet also holds the one block Tailwind has no variant for: the dialog's `@starting-style` entrance and its `::backdrop`.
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

`src/audio/player.ts` owns one `HTMLAudioElement` per clip in the manifest — two today, four when the segment clips land — created and preloaded on first user interaction with the page (pointer-down or focus). Total audio is under ~100 KB, so full preload is fine.

Rules:

- One clip at a time. Starting a clip pauses and rewinds any other.
- The module exposes `preload()`, `play(clipId)`, `stop()`, plus the `useSyncExternalStore` pair: `subscribe(onChange)` (zero-arg notifier, returns unsubscribe) and `getState()` returning `{ playing: ClipId | null }`. `getState` must return a reference-stable value between changes.
- `currentTime` stays out of the reactive state on purpose — it changes every frame and would re-render subscribers at 60fps. The sync experiment reads `getCurrentTime()` inside its own rAF loop.
- React consumes the pair through `src/audio/usePlayerState.ts`, one small `useSyncExternalStore` hook. Component state is derived from the player, never duplicated — no `useEffect` bookkeeping.

Contract details settled while building it:

- `play()` on the clip already playing restarts it from 0 and sends no notification, because the state did not change.
- `preload()` runs once and does nothing after that. `load()` aborts playback in flight, and callers hook `preload()` to every first-interaction event they can find.
- A rejected `play()` — autoplay refusal, load failure — clears the playing state. A generation token stops a stale rejection or a queued `ended` event from clearing a newer playback.
- After a clip ends on its own, `getCurrentTime()` reports its duration until the next `play()` or `stop()`. The sync experiment only reads it while a clip plays.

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

One press easing is shared by every pressable control: `scale(0.98)` over 160 ms on `cubic-bezier(0.23, 1, 0.32, 1)`.

## Frontend behavior

- **NameHero** renders `Uğur` as one `<button>`, not three segments. Clicking it plays `ugur-english`, the guide. Clicking it while it plays stops it. The letters carry no underline, no glow, and no per-letter behavior.
- **NativeControl**: a small `<button>` holding `public/flag-tr.svg` and a speaker glyph, both `aria-hidden`, with `aria-label="Hear it natively, in Turkish"` and `aria-pressed` tracking playback. It plays `ugur-turkish`, and the glyph takes the accent color while it does. This is the page's one icon-only control (see Accessibility).
- **Status**: a `role="status"` region in `App`, `sr-only`, holding "playing the guide…" or "playing in Turkish…". Screen readers hear which clip started. Nothing is printed on the first screen (see Accessibility).
- **PronunciationDialog**: the muted, dotted-underline "see the pronunciation" button opens a native `<dialog>` through `showModal()`, called from the element's ref callback so no `useEffect` is needed. It holds a `sounds like "oo-er"` header, a row per part of the name, and the meaning line at the foot behind a hairline. Escape and a click on the backdrop dismiss it — no visible close button, which keeps the panel quiet. Focus moves into the dialog on open, stays trapped inside it, and returns to the trigger on close. It enters with `@starting-style` — opacity plus `scale(0.96)` over 200 ms, opacity only under `prefers-reduced-motion`.
- **Dialog rows**: U and UR are real `<button>`s that play their clip and append " — playing…" to their own label while active. Ğ is **not** a button — it is a plain row reading "no sound of its own — it just stretches the u", which is where the old Ğ tooltip went.
- **Phasing fallback** (per PRD): if segment clips are absent from the manifest, U and UR play the full English clip.

The mode toggle is gone. Two controls each own one clip, so nothing holds a "current mode" — `MODE_CLIP` lost its last caller and left the manifest with it. What remains there is `segmentClip()`, which resolves the phasing fallback.

### Sync experiment

Behind `?sync=1`, and now without an obvious surface: the hero is a single word with no per-letter cue, so there is nothing left to warm in sequence. The mechanism, if a treatment is found, stays the same — a hand-measured timestamp map per clip and a `requestAnimationFrame` loop reading `getCurrentTime()`, because `timeupdate` alone is too coarse (~250 ms) — and `prefers-reduced-motion` gets a static state instead of anything moving. Deciding what the experiment touches, or cutting it, is its own ticket.

## Accessibility

- Every audio control is a real `<button>`. The name, the U row, and the UR row carry visible text labels.
- The native control is the one exception to "no icon-only controls": the "Still" design asked for a flag and a speaker rather than a labeled toggle. It gets an `aria-label`, `aria-pressed`, a focus ring, and visible "playing…" text the moment it plays. If that trade stops feeling right, give it a short visible label and the exception disappears.
- Keyboard: natural tab order, Enter and Space work for free on real buttons, `:focus-visible` styles. The dialog takes focus on open, returns it on close, and closes on Escape.
- Playing state on the first screen is color on the native control plus an `sr-only` `role="status"` announcement. Visible "playing…" text was tried there and cut — on a page holding three things it read as clutter. The trade: a sighted visitor who cannot hear gets color alone on the native control, and nothing on the hero. Two ways out if that stops being acceptable — print the status line, or give the speaker glyph a shape change while playing. Inside the dialog, where rows already carry text, U and UR say "playing…" inline.
- `prefers-reduced-motion` is honored via Tailwind's `motion-reduce:` variant and the reduced-motion block for the dialog entrance.
- No hover-only features. Hover only ever brightens what click and focus already reach.

## Fonts

The hero uses self-hosted Lora WOFF2 files under the renamed family "Lora Hero." Subset them to basic Latin plus Turkish letters. The subset must include Ğ/ğ (U+011E, U+011F) or the hero breaks.

## Performance budget

- Under 150 KB transferred on first paint (HTML + CSS + JS + font), audio excluded.
- Audio preloads lazily after first interaction, ~100 KB total.
- No third-party requests. Everything ships from the Worker.

## Testing

- Playwright is the only harness. `tests/player.spec.ts` already drives the player contract in a real browser: Vite serves the module, Chromium plays the committed clips.
- The page suite covers: the page loads, the name plays the guide, the native control plays the Turkish clip, "see the pronunciation" opens the dialog on Enter and closes it on Escape, U and UR play from the dialog, Ğ is not a button, every control is keyboard-reachable, and the clip files return 200.
- Clip quality stays a human check (the PRD's Turkish-speaker sign-off). No audio assertions in CI.

## Out of scope

Matches the PRD's non-goals. Additionally out of scope here: SSR, service worker/offline, i18n framework, state libraries, component libraries.
