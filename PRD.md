# say.ugur.dev: Product Requirements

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

- A header gives the fixed spelling with a known word as anchor: sounds like **“oo-er,”** like **“Uber”** without the **b**. The guide, the anchor word, and the dropped letter all carry the bright text color, the words joining them stay muted.
- One row per part of the name, and every row explains rather than plays:
  - **U**, slow “oo,” held long.
  - **Ğ**, no sound of its own: it just stretches the u.
  - **UR**, quick “er.”
- The meaning line sits at the foot.
- Escape and a click outside close the dialog, and so does a quiet **×** at the top right. Without it the panel holds nothing to press at all, and a phone has no Escape key.

The rows play nothing on purpose. The slow “oo” and quick “er” clips are deferred, so a row offering to play them could only play the whole word instead, a promise it cannot keep. The name is the thing that plays.

Everywhere:

- Desktop supports hover and click. Phones support tap.
- Keyboard users can reach and play every audio control, and can open and close the dialog.
- Playback has an active state that adds no noise. The page carries no “playing…” text. It read as clutter on a page this bare, so the native control shows color and a screen reader hears the state announced.

## Audio and content

Use saved audio made with Gemini 3.1 Flash TTS. Commit and serve each clip as a static file.

Version 1 ships two clips. Both are done and live in `public/audio/`: silence-trimmed, matched at −16 LUFS, mono 48 kbps MP3:

- Full native Turkish **Uğur**: `ugur-turkish.mp3`
- Full English guide **“oo-er”**: `ugur-english.mp3`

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

The first release ships with only the two full clips. Until the slow “oo” and quick “er” clips exist, the dialog names those sounds in text and plays neither. Recording them is what turns the U and UR rows into controls.

## Visual direction

The design language is “Still,” picked from four prototypes. Dark and quiet.

- Dark grey-green ground, off-white text, one step of muted grey for secondary text
- Hairline rules, nothing heavier
- One muted blue for active playback
- Large, centered **Uğur** in a refined serif
- Wide spacing and ample empty space
- Few controls, and nothing decorative in the centred column
- No glow anywhere

One decoration ships on purpose, outside that column: a pixel mascot in the bottom right corner. A second after load it climbs into view, blinks once, points at the name, and pops a speech bubble reading **“Sound on, click my name.”**

It earns its place. A page this bare tells a visitor nothing about the name being the play button, and the bubble says so in five words. It stays in the corner, it takes no clicks, and it stops moving after one pass rather than looping in the corner forever. Under reduced motion it appears already in its final pose, pointing, with the bubble open.

Motion stays small and quick. Every pressable control dips a little on press, and the dialog fades and scales in over a fifth of a second. Reduced motion drops the scale and keeps the fade.

Nothing on the first screen should suggest that Ğ has its own sound. The Ğ row in the dialog carries that explanation.

## Accessibility and privacy

- Support reduced-motion settings.
- Do not rely on motion alone. Color is the only visible playing signal on the first screen, a trade made to keep the page quiet. Screen readers get the state announced.
- Provide text for every audio clip.
- Every control carries a name a screen reader can read. Two show no text and have their label spoken rather than printed: the native flag-and-speaker button on the first screen, and the × that closes the dialog.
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
- Letters lighting in time with playback. This was an experiment worth trying, and the Still design ended it: the name is one word, so there is nothing to light in sequence without splitting it back apart.

## Future idea

A later version may add a warm “your turn” coach. It could let visitors practice and receive kind, useful guidance.

It should avoid harsh scores and should not store recordings.

## Launch checklist

- [x] `say.ugur.dev` loads the site.
- [x] `ugur.dev` opens or redirects to the same site.
- [x] Both full clips load and play.
- [x] The English guide appears exactly as **“oo-er”** in the dialog header.
- [x] The name plays the English guide. The flag-and-speaker control plays the native Turkish clip.
- [x] “See the pronunciation” opens the dialog by click, tap, and keyboard. Escape and an outside click close it.
- [x] The dialog names all three parts in text, plays nothing, and a screen reader reads every row.
- [x] Clips sit close in loudness. No clip startles at normal volume.
- [x] Full-name, tap, hover, and keyboard actions work.
- [x] Reduced-motion mode works.
- [x] All audio has visible text.
- [ ] The meaning and origin line has been checked.
- [ ] One or two Turkish speakers have approved the final clips.
- [x] No microphone, live generation, or recording code ships.

What backs the ticks: `say.ugur.dev` returns 200, and `ugur.dev` and `www.ugur.dev` both return 301 to it. The Playwright suite covers the rest, clip by clip and control by control, including the dialog by keyboard and the reduced-motion behavior. Both clips measure −16.4 LUFS integrated, so they sit level with each other. Tap and hover are checked by hand, not in CI.

The two open items each need a person: the dev has to confirm the meaning and origin line, and one or two Turkish speakers have to approve the clips.
