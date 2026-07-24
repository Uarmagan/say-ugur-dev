# say.ugur.dev — Product Requirements

## Goal

Help people say Uğur with ease and confidence.

Both `say.ugur.dev` and `ugur.dev` should open the same experience.

## Target visitor

Someone who has seen the name Uğur and wants a quick, friendly pronunciation guide.

## Experience

The page centers on the name **Uğur**.

A visitor can hear the native Turkish pronunciation or use the English-friendly guide **“oo-er.”** The page feels personal and calm, not like a lesson or test.

The English guide is the tool visitors leave with, so the name itself plays it. The Turkish clip sits one tap away behind a small flag-and-speaker control. It is the payoff, not the lesson.

The first screen holds three things and nothing else: the name, one quiet line, and that small native control. Everything explanatory sits one tap away in the pronunciation dialog. Minimal beats instructional.

The page shows one spelling only: **Uğur**. Two ways to hear it, not two names.

At the foot of the dialog, secondary text says:

> Uğur is a Turkish name associated with good luck or a favorable omen.

## Core interactions

On the first screen:

- The large name is one play control. It plays the full **“oo-er”** guide. The letters are not separate controls and carry no visual cue.
- A small control marked with the Turkish flag and a speaker plays the full native Turkish clip. Its icon colors while playing.
- A quiet line, **“see the pronunciation,”** opens the pronunciation dialog. It plays nothing.

Inside the pronunciation dialog:

- A header gives the fixed spelling: sounds like **“oo-er.”**
- One row per part of the name:
  - **U** plays the slow “oo.”
  - **Ğ** plays nothing, ever. Its row reads: “no sound of its own — it just stretches the u.”
  - **UR** plays the quick “er.”
- The meaning line sits at the foot.
- Escape and a click outside close the dialog.

Everywhere:

- Desktop supports hover and click. Phones support tap.
- Keyboard users can reach and play every audio control, and can open and close the dialog.
- Playback has an active state that adds no noise. The first screen carries no “playing…” text — it read as clutter on a page this bare — so the state is announced to screen readers and shown by color on the native control. The dialog rows, which already carry text, say “playing…” inline.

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

The design language is “Still,” picked from four prototypes. Dark and quiet.

- Dark grey-green ground, off-white text, one step of muted grey for secondary text
- Hairline rules, nothing heavier
- One muted blue for active playback
- Large, centered **Uğur** in a refined serif
- Wide spacing and ample empty space
- Few controls and no decorative clutter
- No glow anywhere

Motion stays small and quick. Every pressable control dips a little on press, and the dialog fades and scales in over a fifth of a second. Reduced motion drops the scale and keeps the fade.

Nothing on the first screen should suggest that Ğ has its own sound. The Ğ row in the dialog carries that explanation.

### Experiment: playback sync

The original idea was letters warming in sequence as a clip plays. The hero is now one word with no per-letter cue, so the experiment has no surface left on the first screen. Its fate is open: either a treatment turns up that keeps the page still, or it gets cut. Anything built goes behind a flag, and reduced-motion visitors get a static state. Cutting this experiment costs nothing.

## Accessibility and privacy

- Support reduced-motion settings.
- Do not rely on motion alone. Color is the only visible playing signal on the first screen, a trade made to keep the page quiet — screen readers get the state announced.
- Provide text for every audio clip.
- Every control carries a name a screen reader can read. One control, the native flag-and-speaker button, shows no text until it plays — it is the single icon-only control on the page and its label is spoken, not printed.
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
- Revealing the meaning line as a reward after playback (it stays plain secondary text at the foot of the dialog)
- A visitor counter (needs a backend)

## Future idea

A later version may add a warm “your turn” coach. It could let visitors practice and receive kind, useful guidance.

It should avoid harsh scores and should not store recordings.

## Launch checklist

- [ ] `say.ugur.dev` loads the site.
- [ ] `ugur.dev` opens or redirects to the same site.
- [ ] Both full clips load and play.
- [ ] The English guide appears exactly as **“oo-er”** in the dialog header.
- [ ] The name plays the English guide. The flag-and-speaker control plays the native Turkish clip.
- [ ] “See the pronunciation” opens the dialog by click, tap, and keyboard. Escape and an outside click close it.
- [ ] In the dialog, U and UR play, Ğ plays nothing, and a screen reader reads all three rows.
- [ ] Clips sit close in loudness. No clip startles at normal volume.
- [ ] Full-name, tap, hover, and keyboard actions work.
- [ ] Reduced-motion mode works.
- [ ] All audio has visible text.
- [ ] The meaning and origin line has been checked.
- [ ] One or two Turkish speakers have approved the final clips.
- [ ] No microphone, live generation, or recording code ships.
