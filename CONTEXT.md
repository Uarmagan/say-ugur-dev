# CONTEXT.md — domain glossary

Terms this project uses, as PRD.md and SPEC.md define them. Use these words in issues, tests, commits, and code names. When a concept is missing here, add it rather than coin a synonym.

## Terms

- **Clip** — one committed MP3 in `public/audio/`, generated offline. The four planned ids: `ugur-turkish`, `ugur-english`, `oo-slow`, `er-quick`. Not "track", "sound file", or "recording".
- **English guide** — the "oo-er" clip. The tool visitors leave with, so the hero plays it. Display spelling is always **"oo-er"**, even though TTS input uses a respelling like "oo-ur".
- **Native Turkish** — the reference clip of Uğur. The payoff, one tap away behind the native control.
- **Hero** — the large **Uğur**, one button, plays the English guide. Not a group of letter buttons.
- **Native control** — the small flag-and-speaker button beside the pronunciation line. Plays the native Turkish clip. Not a "toggle" — it switches nothing.
- **Pronunciation line** — the quiet "see the pronunciation" text under the name. Opens the dialog, plays nothing.
- **Pronunciation dialog** — the modal behind that line: the "oo-er" header, the three rows, the meaning line at the foot. Not a "tooltip", not a "popover".
- **Segment** — one part of the name: **U**, **Ğ**, **UR**. Segments live as rows in the dialog, not as separate controls in the hero.
- **Ğ row** — the dialog row reading "no sound of its own — it just stretches the u". The only place the page explains Ğ. Ğ plays no sound, ever, and is not a button.
- **Meaning line** — "Uğur is a Turkish name associated with good luck or a favorable omen." Sits at the foot of the dialog as plain secondary text, never as a reward for playing.
- **Playing state** — which clip is running. On the first screen it shows as the accent color on the native control and is announced through an `sr-only` status region. In the dialog, the U and UR rows say "playing…" inline.
- **Player** — the framework-free module in `src/audio/player.ts` that owns playback. React observes it through `usePlayerState`, never mirrors it.
- **Manifest** — the clip list in `src/audio/clips.ts`.
- **Phasing fallback** — while `oo-slow` and `er-quick` are absent from the manifest, U and UR play the full English clip.
- **Sync experiment** — the `?sync=1` flag that warms parts of the name in time with playback via a rAF loop. It has no surface in the current design, so it ships only if a still-feeling treatment turns up.
- **Take** — one raw TTS candidate in `scripts/takes/`, gitignored. Picked by ear, then post-processed into a clip.

## Retired terms

The "Still" design dropped these. They appear in older issues and in `MODE_CLIP`, so they are recorded here rather than deleted.

- **Mode** and **mode toggle** — there is no current mode. The hero owns the English guide, the native control owns the Turkish clip.
- **Sound breakdown** — the on-page control group. Its content became the dialog rows.
- **Held-vowel cue** — the visual stretching the "oo" from U through Ğ. The hero carries no cue at all now.
- **Ğ tooltip** — replaced by the Ğ row.

## Fixed spellings

- The name on the page is **Uğur**, one spelling only.
- The guide reads **"oo-er"** everywhere visitors see it.
