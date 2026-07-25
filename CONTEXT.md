# CONTEXT.md: domain glossary

Terms this project uses, as PRD.md and SPEC.md define them. Use these words in issues, tests, commits, and code names. When a concept is missing here, add it rather than coin a synonym.

## Terms

- **Clip**: one committed MP3 in `public/audio/`, generated offline. The four planned ids: `ugur-turkish`, `ugur-english`, `oo-slow`, `er-quick`. Not "track", "sound file", or "recording".
- **English guide**: the "oo-er" clip. The tool visitors leave with, so the hero plays it. Display spelling is always **"oo-er"**, even though TTS input uses a respelling like "oo-ur".
- **Native Turkish**: the reference clip of Uğur. The payoff, one tap away behind the native control.
- **Hero**: the large **Uğur**, one button, plays the English guide. Not a group of letter buttons.
- **Native control**: the small flag-and-speaker button beside the pronunciation line. Plays the native Turkish clip. Not a "toggle". It switches nothing.
- **Pronunciation line**: the quiet "see the pronunciation" text under the name. Opens the dialog, plays nothing.
- **Pronunciation dialog**: the modal behind that line: the "oo-er" header, the three rows, the meaning line at the foot, and a muted **×** at the top right, its only control. Not a "tooltip", not a "popover".
- **Segment**: one part of the name: **U**, **Ğ**, **UR**. Segments live as rows in the dialog, not as controls. No segment plays a sound while `oo-slow` and `er-quick` stay deferred.
- **Ğ row**: the dialog row reading "no sound of its own: it just stretches the u". The only place the page explains Ğ. Ğ plays no sound, ever.
- **Meaning line**: "Uğur is a Turkish name associated with good luck or a favorable omen." Sits at the foot of the dialog as plain secondary text, never as a reward for playing.
- **Mascot**: the pixel figure fixed in the bottom right corner. It climbs into view, blinks once, then points at the name behind a speech bubble reading "Sound on, click my name". Decoration, not a control: the sprite is `aria-hidden` and the block takes `pointer-events: none`. Its vocabulary is `.name-mascot`, `.name-mascot__sprite` and `.name-mascot__bubble` in `src/styles.css`, and the component is `NameMascot`. Not a "character", not a "logo".
- **Playing state**: which clip is running. It shows as the accent color on the native control, driven by `data-playing`, and an `sr-only` status region announces it.
- **Press**: the `.press` class every pressable control wears: a `scale(0.98)` dip on `:active`, dropped under reduced motion.
- **Player**: the framework-free module in `src/audio/player.ts` that owns playback. React observes it through `usePlayerState`, never mirrors it.
- **Manifest**: the clip list in `src/audio/clips.ts`.
- **Take**: raw TTS output kept in `scripts/takes/`, gitignored. A take is picked by ear, then post-processed into a clip.

## Retired terms

The "Still" design dropped these. They appear in older issues and in SPEC.md's account of what came out, so they are recorded here rather than deleted. None of them survives in code: `src/audio/clips.ts` holds `CLIP_MANIFEST` and its `ClipId` type, nothing else.

- **Mode** and **mode toggle**: there is no current mode. The hero owns the English guide, the native control owns the Turkish clip.
- **Sound breakdown**: the on-page control group. Its content became the dialog rows.
- **Held-vowel cue**: the visual stretching the "oo" from U through Ğ. The hero carries no cue at all now.
- **Ğ tooltip**: replaced by the Ğ row.
- **Sync experiment**: the `?sync=1` flag that would have warmed letters in time with playback. Cut: the name is one word, so there is nothing to warm.
- **Phasing fallback**: U and UR playing the full English guide until the segment clips exist. Cut with the row controls: the rows explain in text instead, so nothing needs a stand-in clip.

## Fixed spellings

- The name on the page is **Uğur**, one spelling only.
- The guide reads **"oo-er"** everywhere visitors see it.
