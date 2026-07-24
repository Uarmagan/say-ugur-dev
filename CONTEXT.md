# CONTEXT.md — domain glossary

Terms this project uses, as PRD.md and SPEC.md define them. Use these words in issues, tests, commits, and code names. When a concept is missing here, add it rather than coin a synonym.

## Terms

- **Clip** — one committed MP3 in `public/audio/`, generated offline. The four planned ids: `ugur-turkish`, `ugur-english`, `oo-slow`, `er-quick`. Not "track", "sound file", or "recording".
- **Mode** — which full clip the name plays: **English guide** (default) or **native Turkish**. Two ways to hear one name, never two names. Not "language" or "accent".
- **English guide** — the "oo-er" clip. The tool visitors leave with. Display spelling is always **"oo-er"**, even though TTS input uses a respelling like "oo-ur".
- **Native Turkish** — the reference clip of Uğur. The payoff, one tap away.
- **Segment** — one of the three inline parts of the hero name: **U**, **Ğ**, **UR**. Each is its own button.
- **Sound breakdown** — the small control group where U plays the slow "oo" and UR plays the quick "er".
- **Held-vowel cue** — the soft visual that stretches the "oo" from U through Ğ. Driven by `data-cue`. Not a "highlight" or "animation" in copy.
- **Ğ tooltip** — the soft explainer that opens when Ğ is activated. Ğ plays no sound, ever.
- **Player** — the framework-free module in `src/audio/player.ts` that owns playback. React observes it, never mirrors it.
- **Manifest** — the clip list in `src/audio/clips.ts`, including the mode→clip mapping.
- **Phasing fallback** — while `oo-slow` and `er-quick` are absent from the manifest, U and UR play the full English clip.
- **Sync experiment** — the `?sync=1` flag that warms segments in time with playback via a rAF loop. Ship only if the page stays calm.
- **Take** — one raw TTS candidate in `scripts/takes/`, gitignored. Picked by ear, then post-processed into a clip.

## Fixed spellings

- The name on the page is **Uğur**, one spelling only.
- The guide reads **"oo-er"** everywhere visitors see it.
