import { useRef } from "react";

const FOCUS =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent";

// The rows explain, they never play. Both segment clips are deferred, so a row
// labelled 'slow "oo"' could only play the whole word — a promise it cannot
// keep. The name is the play control.
const ROWS = [
  { segment: "U", note: "slow “oo”, held long" },
  { segment: "Ğ", note: "no sound of its own — it just stretches the u" },
  { segment: "UR", note: "quick “er”" },
];

export function PronunciationDialog() {
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button
        type="button"
        className={`press tap ${FOCUS} underline decoration-muted/50 decoration-dotted underline-offset-4 [--press-scale:0.94] hover:text-text`}
        onClick={() => dialog.current?.showModal()}
      >
        see the pronunciation
      </button>

      {/* The panel stays mounted and open/closed is the browser's business, not
          React's. Unmounting it would take the element away mid-fade and leave
          focus on <body>, and there would be nothing left on screen to run the
          exit on. showModal() traps focus, closes on Escape, and hands focus
          back to the trigger — none of which a div gets for free. */}
      <dialog
        ref={dialog}
        aria-label="How to say Uğur"
        // A black shadow on a near-black ground is bytes and nothing else. The
        // panel clears the page by one step of surface, and on a dark ground
        // that step reads as a lit edge rather than a cast shadow.
        className="dialog fixed inset-0 m-auto h-fit w-[calc(100%-3rem)] max-w-sm rounded-2xl border border-rule bg-surface text-left text-text"
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}
      >
        <div className="p-7">
          <p className="pb-4 text-sm text-muted">
            sounds like <span className="text-text">“oo-er”</span>, like
            “Uber” without the B
          </p>

          {ROWS.map(({ segment, note }) => (
            <div key={segment} className="flex w-full flex-col gap-1 py-3">
              <span className="font-hero text-xl font-semibold">
                {segment}
              </span>
              <span className="text-sm text-muted">{note}</span>
            </div>
          ))}

          <p className="font-hero mt-6 border-t border-rule pt-5 text-sm font-normal text-muted">
            Uğur is a Turkish name associated with good luck or a favorable
            omen.
          </p>
        </div>
      </dialog>
    </>
  );
}
