import { useState } from "react";
import { segmentClip, type Segment } from "../audio/clips";
import { play } from "../audio/player";
import { usePlayerState } from "../audio/usePlayerState";

const PRESS =
  "ease-press cursor-pointer transition-transform duration-[160ms] active:scale-[0.98]";
const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

export function PronunciationDialog() {
  const [open, setOpen] = useState(false);
  const [lastSegment, setLastSegment] = useState<Segment | null>(null);
  const { playing } = usePlayerState();

  // Under the phasing fallback both rows share one clip, so the row that
  // started playback marks itself, rather than every row on that clip.
  const isPlaying = (segment: Segment) =>
    lastSegment === segment && playing === segmentClip(segment);

  const startSegment = (segment: Segment) => {
    setLastSegment(segment);
    play(segmentClip(segment));
  };

  return (
    <>
      <button
        type="button"
        className={`${PRESS} ${FOCUS} underline decoration-muted/50 decoration-dotted underline-offset-4 hover:text-text`}
        onClick={() => setOpen(true)}
      >
        see the pronunciation
      </button>

      {open && (
        <dialog
          // showModal() traps focus, closes on Escape, and returns focus to the
          // trigger — none of which a div gets for free.
          ref={(element) => {
            if (element && !element.open) element.showModal();
          }}
          aria-label="How to say Uğur"
          className="dialog fixed inset-0 m-auto h-fit w-[calc(100%-3rem)] max-w-sm rounded-2xl bg-surface text-left text-text shadow-2xl"
          onClose={() => setOpen(false)}
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div className="p-7">
            <p className="pb-4 text-sm text-muted">
              sounds like <span className="text-text">“oo-er”</span>
            </p>

            <button
              type="button"
              className={`${PRESS} ${FOCUS} flex w-full items-baseline gap-5 py-3 text-left hover:text-white`}
              onClick={() => startSegment("u")}
            >
              <span className="font-hero w-12 shrink-0 text-xl font-semibold">
                U
              </span>
              <span className="text-sm text-muted">
                slow “oo”, held long{isPlaying("u") ? " — playing…" : ""}
              </span>
            </button>

            <div className="flex w-full items-baseline gap-5 py-3">
              <span className="font-hero w-12 shrink-0 text-xl font-semibold">
                Ğ
              </span>
              <span className="text-sm text-muted">
                no sound of its own — it just stretches the u
              </span>
            </div>

            <button
              type="button"
              className={`${PRESS} ${FOCUS} flex w-full items-baseline gap-5 py-3 text-left hover:text-white`}
              onClick={() => startSegment("ur")}
            >
              <span className="font-hero w-12 shrink-0 text-xl font-semibold">
                UR
              </span>
              <span className="text-sm text-muted">
                quick “er”{isPlaying("ur") ? " — playing…" : ""}
              </span>
            </button>

            <p className="font-hero mt-6 border-t border-rule pt-5 text-sm font-normal text-muted">
              Uğur is a Turkish name associated with good luck or a favorable
              omen.
            </p>
          </div>
        </dialog>
      )}
    </>
  );
}
