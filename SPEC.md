# say.ugur.dev — Technical Spec

Companion to [PRD.md](PRD.md). The PRD says what the site does. This spec says how we build it.

## Stack

- **Vite + React + TypeScript.** The page is one screen, but its state (which clip plays, tooltip open, cue active, sync experiment) is easier to hold in React than in hand-rolled DOM code. React also keeps the door open for the "your turn" coach later.
- **Tailwind CSS v4** via the Vite plugin. One stylesheet, `src/styles.css`, holds the `@import "tailwindcss"` line and the `@theme` block with the palette and type scale as tokens. Everything else is utility classes in the components. The few stateful styles (held-vowel cue, playing glow) use `data-` attributes with Tailwind's `data-[...]` variants, plus a small custom block in the stylesheet where a variant gets awkward.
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
    components/       # NameHero, SoundBreakdown, ModeToggle, Tooltip
    audio/player.ts   # playback manager (framework-free module)
    styles.css
  public/
    audio/            # final picked clips, committed
      ugur-turkish.mp3
      ugur-english.mp3
      oo-slow.mp3
      er-quick.mp3
    fonts/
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

`src/audio/player.ts` owns the four `HTMLAudioElement` instances, created and preloaded on first user interaction with the page (pointer-down or focus anywhere in the hero). Total audio is under ~100 KB, so full preload is fine.

Rules:

- One clip at a time. Starting a clip pauses and rewinds any other.
- The module exposes `preload()`, `play(clipId)`, `stop()`, plus the `useSyncExternalStore` pair: `subscribe(onChange)` (zero-arg notifier, returns unsubscribe) and `getState()` returning `{ playing: ClipId | null }`. `getState` must return a reference-stable value between changes.
- `currentTime` stays out of the reactive state on purpose — it changes every frame and would re-render subscribers at 60fps. The sync experiment reads `getCurrentTime()` inside its own rAF loop.
- React consumes the pair through one small `useSyncExternalStore` hook. Component state is derived from the player, never duplicated — no `useEffect` bookkeeping.

## Frontend behavior

- **NameHero** renders `Uğur` as three inline segments — U, Ğ, UR — inside one button-like wrapper. Clicking the name plays the active mode's full clip. Each segment is also its own button for the breakdown sounds.
- **Ğ tooltip**: Ğ is a real `<button>`. Activating it plays nothing and toggles the tooltip, which the button references via `aria-describedby`. Escape and blur dismiss it. It is not a hover-only `title`.
- **Held-vowel cue**: a CSS underline/glow that spans U and Ğ, driven by a `data-cue` attribute. Appears on hover of U and during "oo" or full-clip playback.
- **Mode toggle**: two labeled options, English guide (default) and native Turkish. Plain radio-style buttons, current mode in component state.
- **Phasing fallback** (per PRD): if segment clips are absent from the manifest, U and UR play the full English clip.

### Sync experiment

Behind `?sync=1`. A per-clip timestamp map (hand-measured, hardcoded) marks when each segment starts. A `requestAnimationFrame` loop reads `player.currentTime` while playing and sets the active segment attribute — `timeupdate` alone is too coarse (~250 ms). `prefers-reduced-motion` replaces the moving glow with the static cue. If the experiment ships, the flag flips to default-on; if not, the code is one small module to delete.

## Accessibility

- Every audio control is a `<button>` with a visible text label — no icon-only controls.
- Keyboard: natural tab order, Enter and Space work for free on real buttons, `:focus-visible` styles.
- Playing state is shown by color plus a text change ("Playing…"), so color is never the only signal.
- `prefers-reduced-motion` is honored via Tailwind's `motion-reduce:` variant on the animated bits.
- No hover-only features: hover previews the cue, but everything hover does, click and focus also do.

## Fonts

Self-hosted WOFF2, subset to basic Latin plus Turkish letters — the subset must include Ğ/ğ (U+011E, U+011F) or the hero breaks. Verify the chosen face has a good ğ before committing to it. Exact typeface is a design-time decision within the PRD's "refined sans serif" direction.

## Performance budget

- Under 150 KB transferred on first paint (HTML + CSS + JS + font), audio excluded.
- Audio preloads lazily after first interaction, ~100 KB total.
- No third-party requests. Everything ships from the Worker.

## Testing

- One Playwright smoke test: page loads, four labeled audio controls exist and are keyboard-reachable, Ğ tooltip opens on Enter, audio elements point at files that return 200.
- Clip quality stays a human check (the PRD's Turkish-speaker sign-off). No audio assertions in CI.

## Out of scope

Matches the PRD's non-goals. Additionally out of scope here: SSR, service worker/offline, i18n framework, state libraries, component libraries.
