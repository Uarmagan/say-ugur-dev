import { useState } from "react";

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
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={`press ${FOCUS} underline decoration-muted/50 decoration-dotted underline-offset-4 [--press-scale:0.94] hover:text-text`}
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
            // close() rather than unmounting, or the browser never hands focus
            // back to the trigger.
            if (event.target === event.currentTarget)
              event.currentTarget.close();
          }}
        >
          <div className="p-7">
            <p className="pb-4 text-sm text-muted">
              sounds like <span className="text-text">“oo-er”</span>
            </p>

            {ROWS.map(({ segment, note }) => (
              <div
                key={segment}
                className="flex w-full items-baseline gap-5 py-3"
              >
                <span className="font-hero w-12 shrink-0 text-xl font-semibold">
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
      )}
    </>
  );
}
