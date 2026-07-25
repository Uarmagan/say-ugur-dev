# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

say.ugur.dev is a one-screen site that teaches visitors to pronounce the name **Uğur**. [PRD.md](PRD.md) defines the product behavior and [SPEC.md](SPEC.md) defines the technical design. Read both before making product or architecture decisions: they are the source of truth. [README.md](README.md) is the outside view, for a visitor to the repo. [CONTEXT.md](CONTEXT.md) fixes the words this project uses.

## Commands

Package manager is pnpm.

- `pnpm dev`: Vite dev server
- `pnpm build`: typecheck (`tsc --noEmit`) then Vite build to `dist/`
- `pnpm test`: Playwright tests in `tests/` (starts its own dev server on port 4173, `reuseExistingServer: false`, so stop any server already on that port)
- `pnpm test -g "<title>"`: run a single test by title
- `pnpm generate:og`: redraw `public/og.png`
- `pnpm exec playwright install chromium`: needed once before the first `pnpm test` or `pnpm generate:og`. There is no postinstall hook.
- Deploys: Workers Builds on push to `main`, no manual deploy step. `wrangler.jsonc` defines an assets-only Worker serving `dist/`, with no server code.

## Architecture

Vite + React 19 + TypeScript + Tailwind v4. No backend, no state libraries, no third-party requests at runtime.

The core design is a framework-free audio module that React observes:

- `src/audio/player.ts` owns the `HTMLAudioElement`s and enforces one-clip-at-a-time. It exposes `preload()`, `play(clipId)`, `stop()`, plus a `useSyncExternalStore` contract: `subscribe(onChange)` and `getState()` returning `{ playing: ClipId | null }`. `getState` must be reference-stable between changes. `currentTime` is deliberately excluded from reactive state, because it changes every frame. `getCurrentTime()` reads it outside the store, and only the tests call it.
- `src/audio/clips.ts` is the clip manifest and nothing else. Segment clips (`oo-slow`, `er-quick`) are deferred, and the dialog's U/Ğ/UR rows explain those sounds in text rather than playing a stand-in.
- Components (`NameHero`, `NativeControl`, `PronunciationDialog`) derive all state from the player through the `usePlayerState` hook. Never duplicate playback state in component state. `NameMascot` is the fourth component and touches no state at all: it is a fixed-position sprite and speech bubble driven entirely by CSS.

Audio clips are committed static files in `public/audio/` (generated offline with Gemini TTS, see SPEC's audio pipeline). Never generate audio at runtime.

## Constraints that shape code here

- Accessibility rules from the SPEC are non-negotiable: every audio control is a real `<button>` with a visible text label, `prefers-reduced-motion` is honored, nothing is hover-only. Three recorded exceptions, all in SPEC's Accessibility section: the native flag-and-speaker control and the dialog's × carry no visible label, and the first screen shows playing state by color plus an `sr-only` announcement rather than visible text.
- None of the U/Ğ/UR rows is a control. They explain the parts of the name in text. Only the name and the native control play anything.
- The mascot is decoration. Its sprite is `aria-hidden`, the whole block is `pointer-events: none`, and it blinks once rather than looping, which keeps it clear of WCAG 2.2.2. Do not give it anything to click.
- Performance budget: under 150 KB on first paint, audio excluded. Today that is about 79 KB plus a 64 KB mascot sprite. Audio preloads only after the first user interaction.
- Styling: Tailwind utilities in components, design tokens in the `@theme` block in `src/styles.css`, stateful styles via `data-` attributes with `data-[...]` variants. Shared behavior that needs a media-query carve-out, or that Tailwind has no variant for, goes in the stylesheet as a class: `.press`, `.tap`, `.dialog`, and the `.name-mascot` block.
- Fonts must include Ğ/ğ (U+011E/U+011F) in any subset. The shipped family is **Hero Serif**, a renamed Lora subset built by `scripts/subset-lora.py`. The OFL forces the rename, so do not name the family after Lora or reuse any whole word from it.

## Docs

- `PRD.md` and `SPEC.md` are the source of truth and stay current. When behavior changes, change them in the same pass.
- `CONTEXT.md` is the glossary. When a concept has no word yet, add one there rather than coining a synonym in code.
- `README.md` is for people outside the project. Keep the setup steps in it true.
