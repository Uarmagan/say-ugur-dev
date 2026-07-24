# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

say.ugur.dev — a one-screen site that teaches visitors to pronounce the name **Uğur**. [PRD.md](PRD.md) defines the product behavior and [SPEC.md](SPEC.md) defines the technical design. Read both before making product or architecture decisions — they are the source of truth, and much of the code is still scaffold stubs to be filled in against them.

## Commands

Package manager is pnpm.

- `pnpm dev` — Vite dev server
- `pnpm build` — typecheck (`tsc --noEmit`) then Vite build to `dist/`
- `pnpm test` — Playwright tests in `tests/` (starts its own dev server on port 4173, `reuseExistingServer: false` — stop any server already on that port)
- `pnpm test -g "<title>"` — run a single test by title
- Deploys: Workers Builds on push to `main`, no manual deploy step. `wrangler.jsonc` defines an assets-only Worker serving `dist/` — no server code.

## Architecture

Vite + React 19 + TypeScript + Tailwind v4. No backend, no state libraries, no third-party requests at runtime.

The core design is a framework-free audio module that React observes:

- `src/audio/player.ts` owns the `HTMLAudioElement`s and enforces one-clip-at-a-time. It exposes `preload()`, `play(clipId)`, `stop()`, plus a `useSyncExternalStore` contract: `subscribe(onChange)` and `getState()` returning `{ playing: ClipId | null }`. `getState` must be reference-stable between changes. `currentTime` is deliberately excluded from reactive state (it changes every frame) — `getCurrentTime()` reads it outside the store, and only the tests call it.
- `src/audio/clips.ts` is the clip manifest and nothing else. Segment clips (`oo-slow`, `er-quick`) are deferred, and the dialog's U/Ğ/UR rows explain those sounds in text rather than playing a stand-in.
- Components (`NameHero`, `NativeControl`, `PronunciationDialog`) derive all state from the player through the `usePlayerState` hook — never duplicate playback state in component state.

Audio clips are committed static files in `public/audio/` (generated offline with Gemini TTS, see SPEC's audio pipeline). Never generate audio at runtime.

## Constraints that shape code here

- Accessibility rules from the SPEC are non-negotiable: every audio control is a real `<button>` with a visible text label, `prefers-reduced-motion` is honored, nothing is hover-only. Three recorded exceptions, all in SPEC's Accessibility section: the native flag-and-speaker control and the dialog's × carry no visible label, and the first screen shows playing state by color plus an `sr-only` announcement rather than visible text.
- None of the U/Ğ/UR rows is a control. They explain the parts of the name in text. Only the name and the native control play anything.
- Performance budget: under 150 KB first paint excluding audio, audio preloads only after first user interaction.
- Styling: Tailwind utilities in components, design tokens in the `@theme` block in `src/styles.css`, stateful styles via `data-` attributes with `data-[...]` variants. Shared behavior that needs a media-query carve-out goes in the stylesheet as a class — `.press` is the one.
- Fonts must include Ğ/ğ (U+011E/U+011F) in any subset.

## Agent skills

### Issue tracker

Issues live as local markdown files under `.scratch/<feature>/`. See `docs/agents/issue-tracker.md`.

### Triage labels

Default labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `CONTEXT.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.
