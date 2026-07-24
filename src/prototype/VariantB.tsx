// PROTOTYPE variant B — "Glow". Each letter is its own button. Cue is a soft
// glow behind U–ğ; letters warm toward the accent while playing. The loud end.
import { useState } from "react";
import type { ProtoPlayback } from "./PrototypePage";

export function VariantB({ mode, setMode, active, start, stop }: ProtoPlayback) {
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const [cueHover, setCueHover] = useState(false);
  const cueOn = cueHover || active === "hero" || active === "u";
  const warm = (on: boolean) =>
    `cursor-pointer transition-colors duration-300 motion-reduce:transition-none ${
      on ? "text-[#a5c4b6]" : "text-[#ecebe6] hover:text-[#a5c4b6]/70"
    }`;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#1a1a19] px-6 text-[#ecebe6]">
      <div className="relative text-center">
        <div
          aria-hidden
          className={`absolute -top-8 -left-10 h-40 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(165,196,182,0.28),transparent)] blur-xl transition-opacity duration-500 motion-reduce:transition-none md:h-56 md:w-72 ${cueOn ? "opacity-100" : "opacity-0"}`}
        />
        <h1
          aria-label="Uğur"
          className="font-hero relative text-display font-semibold md:text-[7.5rem]"
        >
          <button
            type="button"
            className={warm(active === "u" || active === "hero")}
            onClick={() => start("u")}
            onMouseEnter={() => setCueHover(true)}
            onMouseLeave={() => setCueHover(false)}
          >
            U
          </button>
          <button
            type="button"
            className={warm(active === "hero")}
            aria-describedby={tooltipOpen ? "gh-tooltip" : undefined}
            aria-expanded={tooltipOpen}
            onClick={() => setTooltipOpen(!tooltipOpen)}
            onBlur={() => setTooltipOpen(false)}
          >
            ğ
          </button>
          <button
            type="button"
            className={warm(active === "ur" || active === "hero")}
            onClick={() => start("ur")}
          >
            ur
          </button>
        </h1>
        {tooltipOpen && (
          <p
            id="gh-tooltip"
            role="status"
            className="absolute left-1/2 mt-2 w-64 -translate-x-1/2 rounded-lg bg-[#262624] px-4 py-3 text-sm text-[#c9c7c1] shadow-xl"
          >
            Ğ makes no sound of its own. It just stretches the u.
          </p>
        )}

        <div className="mt-12 flex items-center justify-center">
          <button
            type="button"
            className={`cursor-pointer rounded-full border px-6 py-2 text-sm transition-colors duration-300 motion-reduce:transition-none ${
              active === "hero"
                ? "border-[#a5c4b6] text-[#a5c4b6]"
                : "border-[#3a3a38] text-[#ecebe6] hover:border-[#a5c4b6]/60"
            }`}
            onClick={() => (active === "hero" ? stop() : start("hero"))}
          >
            {active === "hero"
              ? "Playing…"
              : mode === "english"
                ? "Play “oo-er”"
                : "Play Uğur"}
          </button>
        </div>

        <div className="mt-8 inline-flex rounded-full bg-[#242422] p-1 text-sm">
          <button
            type="button"
            className={`cursor-pointer rounded-full px-4 py-1.5 ${mode === "english" ? "bg-[#3a3a38] text-[#ecebe6]" : "text-[#8f8d86]"}`}
            onClick={() => setMode("english")}
          >
            English guide
          </button>
          <button
            type="button"
            className={`cursor-pointer rounded-full px-4 py-1.5 ${mode === "turkish" ? "bg-[#3a3a38] text-[#ecebe6]" : "text-[#8f8d86]"}`}
            onClick={() => setMode("turkish")}
          >
            native Turkish
          </button>
        </div>

        <p className="font-hero mt-12 max-w-md text-base font-normal text-[#8f8d86]">
          Uğur is a Turkish name associated with good luck or a favorable omen.
        </p>
      </div>
    </main>
  );
}
