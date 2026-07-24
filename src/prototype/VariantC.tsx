// PROTOTYPE variant C — "Ledger". Left-aligned; the sound breakdown is a list
// of labeled rows, the Ğ explainer expands inline, a vertical line spanning
// the U and Ğ rows carries the held-vowel cue. Playing state is an accent bar
// plus label. The explicit middle.
import { useState } from "react";
import type { ProtoPlayback } from "./PrototypePage";

export function VariantC({ mode, setMode, active, start, stop }: ProtoPlayback) {
  const [ghOpen, setGhOpen] = useState(false);
  const cueOn = active === "hero" || active === "u";

  const row = (on: boolean) =>
    `flex w-full cursor-pointer items-baseline gap-6 border-l-2 py-4 pl-6 text-left ${
      on ? "border-[#8fb0c0]" : "border-transparent hover:border-[#3a3a38]"
    }`;

  return (
    <main className="flex min-h-screen justify-center bg-[#141414] px-6 py-16 text-[#e4e2dd]">
      <div className="w-full max-w-xl">
        <div className="flex items-center justify-between text-sm text-[#88867f]">
          <span>say.ugur.dev</span>
          <span>
            <button
              type="button"
              className={`cursor-pointer ${mode === "english" ? "text-[#e4e2dd]" : ""}`}
              onClick={() => setMode("english")}
            >
              oo-er
            </button>
            {" / "}
            <button
              type="button"
              className={`cursor-pointer ${mode === "turkish" ? "text-[#e4e2dd]" : ""}`}
              onClick={() => setMode("turkish")}
            >
              native
            </button>
          </span>
        </div>

        <h1 className="font-hero mt-16 text-display font-semibold md:text-[6.5rem]">
          <button
            type="button"
            className="cursor-pointer hover:text-white"
            onClick={() => (active === "hero" ? stop() : start("hero"))}
          >
            Uğur
          </button>
        </h1>
        <p className="mt-2 h-5 text-sm text-[#88867f]" aria-live="polite">
          {active === "hero"
            ? "playing…"
            : mode === "english"
              ? "sounds like “oo-er” — tap the name"
              : "native Turkish — tap the name"}
        </p>

        <div className="relative mt-14">
          <div
            aria-hidden
            className={`absolute top-0 left-0 h-[7.5rem] w-px ${cueOn ? "bg-[#8fb0c0]" : "bg-[#2c2c2a]"}`}
          />
          <button type="button" className={row(active === "u")} onClick={() => start("u")}>
            <span className="font-hero w-16 text-2xl font-semibold">U</span>
            <span className="text-sm text-[#88867f]">
              slow “oo”, held long{active === "u" ? " — playing…" : ""}
            </span>
          </button>
          <button
            type="button"
            className={row(false)}
            aria-expanded={ghOpen}
            onClick={() => setGhOpen(!ghOpen)}
          >
            <span className="font-hero w-16 text-2xl font-semibold">Ğ</span>
            <span className="text-sm text-[#88867f]">
              {ghOpen
                ? "makes no sound of its own. It just stretches the u."
                : "no sound — tap to see why"}
            </span>
          </button>
          <button type="button" className={row(active === "ur")} onClick={() => start("ur")}>
            <span className="font-hero w-16 text-2xl font-semibold">UR</span>
            <span className="text-sm text-[#88867f]">
              quick “er”{active === "ur" ? " — playing…" : ""}
            </span>
          </button>
        </div>

        <p className="font-hero mt-16 text-base font-normal text-[#88867f]">
          Uğur is a Turkish name associated with good luck or a favorable omen.
        </p>
      </div>
    </main>
  );
}
