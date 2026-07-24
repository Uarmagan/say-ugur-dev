# say.ugur.dev — Product Requirements

## Goal

Help people say Uğur with ease and confidence.

Both `say.ugur.dev` and `ugur.dev` should open the same experience.

## Target visitor

Someone who has seen the name Uğur and wants a quick, friendly pronunciation guide.

## Experience

The page centers on the name **Uğur**.

A visitor can hear the native Turkish pronunciation or use the English-friendly guide **“oo-er.”** The page feels personal and calm, not like a lesson or test.

The English guide is the default. It is the tool visitors leave with. The Turkish clip sits one tap away, labeled “hear it natively.” It is the payoff, not the lesson.

The page shows one spelling only: **Uğur**. Two ways to hear it, not two names.

Secondary text may say:

> Uğur is a Turkish name associated with good luck or a favorable omen.

## Core interactions

- The large name is the main play control.
- Turkish mode plays the full native Turkish clip.
- English mode plays the full **“oo-er”** guide.
- A small sound breakdown offers two controls:
  - **U** plays the slow “oo.”
  - **UR** plays the quick “er.”
- **Ğ** has no isolated sound. A thin visual cue extends the “oo” from U through Ğ.
- Clicking or tapping **Ğ** plays nothing. A soft tooltip appears instead: “Ğ makes no sound of its own. It just stretches the u.”
- The cue may appear on hover and during playback.
- Desktop supports hover and click.
- Phones support tap.
- Keyboard users can reach and play every audio control.
- Playback has a clear active state without adding noise to the page.

## Audio and content

Use saved audio made with Gemini 3.1 Flash TTS. Commit and serve each clip as a static file.

Version 1 ships two clips. Both are done and live in `public/audio/` — silence-trimmed, matched at −16 LUFS, mono 48 kbps MP3:

- Full native Turkish **Uğur** — `ugur-turkish.mp3`
- Full English guide **“oo-er”** — `ugur-english.mp3`

Deferred to a later release:

- Slow **“oo”**
- Quick **“er”**

Do not generate audio during a visit.

Keep clips clean, short, and close in volume. Do not add music or sound effects. Label each clip with visible text so visitors can understand it without sound.

The English guide helps English speakers get close. The Turkish clip remains the accurate reference.

### Generating the clips

Plain “oo-er” text makes the model read a tired sigh or a long “oooh.” The fix that works combines a phonetic style prompt with a respelled text:

- Style prompt: describe the sounds outright. “Say the two-syllable made-up word — first syllable ‘oo’ as in ‘food,’ second syllable ‘er’ as in ‘her.’ Two distinct syllables, even pace, neutral tone. Not a sigh or exclamation.”
- Text: use a respelling that keeps the second syllable, such as “oo-ur,” rather than the display spelling “oo-er.”
- Generate each clip as its own TTS call. Do not slice segments out of a longer clip.
- Generate several takes per clip and pick by ear.
- Normalize loudness across the final set (ffmpeg loudnorm), export mono, keep files small.

The display text stays **“oo-er”** everywhere on the page, whatever spelling the TTS call uses.

### Phasing

The first release ships with only the two full clips. Until the slow “oo” and quick “er” clips exist, the U and UR controls play the full English guide.

## Visual direction

- Warm off-white background
- Near-black text
- One muted Turkish blue or deep green for active playback
- Large, centered **Uğur**
- Refined sans serif type
- Wide spacing and ample empty space
- Few controls and no decorative clutter

The held-vowel cue should feel soft and clear. It must not distort the spelling or suggest that Ğ has its own sound.

### Experiment: playback sync

Letters may warm up in sequence as a clip plays, with the glow holding from U through Ğ. Build it behind a flag and test it. Ship it only if it keeps the page calm. Reduced-motion visitors get a static cue instead. Cutting this experiment costs nothing.

## Accessibility and privacy

- Support reduced-motion settings.
- Do not rely on motion or color alone.
- Provide text for every audio clip.
- Use clear focus states.
- Support keyboard use with Enter and Space.
- Do not make any feature depend on hover.
- Do not request microphone access.
- Do not record or store visitor audio.

## Non-goals

The first release does not include:

- Pronunciation scoring
- Speech recognition
- Live TTS
- Stored recordings
- A full language lesson
- An elaborate personal portfolio
- Extra history or lore about the name
- A copy-to-clipboard button for “Uğur” (people type the English “Ugur”)
- Revealing the meaning line as a reward after playback (it stays plain secondary text)
- A visitor counter (needs a backend)

## Future idea

A later version may add a warm “your turn” coach. It could let visitors practice and receive kind, useful guidance.

It should avoid harsh scores and should not store recordings.

## Launch checklist

- [ ] `say.ugur.dev` loads the site.
- [ ] `ugur.dev` opens or redirects to the same site.
- [ ] Both full clips load and play.
- [ ] The English guide appears exactly as **“oo-er.”**
- [ ] Turkish and English modes play the right full clip.
- [ ] U, Ğ, and UR behave as described.
- [ ] The Ğ tooltip appears on click and tap, and its text is readable by screen readers.
- [ ] Clips sit close in loudness. No clip startles at normal volume.
- [ ] Full-name, tap, hover, and keyboard actions work.
- [ ] Reduced-motion mode works.
- [ ] All audio has visible text.
- [ ] The meaning and origin line has been checked.
- [ ] One or two Turkish speakers have approved the final clips.
- [ ] No microphone, live generation, or recording code ships.
