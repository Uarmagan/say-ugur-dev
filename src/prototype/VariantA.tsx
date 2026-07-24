// PROTOTYPE variant A — "Quiet". The whole name is one button. Cue is a
// hairline underline under Uğ; playing state is text-only. The whisper end.
import { useState } from "react";
import type { ProtoPlayback } from "./PrototypePage";

export function VariantA({ mode, setMode, active, start, stop }: ProtoPlayback) {
  const [noteOpen, setNoteOpen] = useState(false);
  const cueOn = active === "hero" || active === "u";

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#171716] px-6 text-[#e7e5e0]">
      <div className="text-center">
        <h1 className="font-hero text-display font-semibold md:text-[7rem]">
          <button
            type="button"
            className="group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#9db8c6]"
            onClick={() => (active ? stop() : start("hero"))}
          >
            <span
              className={
                cueOn
                  ? "border-b-2 border-[#9db8c6]"
                  : "border-b-2 border-transparent group-hover:border-[#9db8c6]/40"
              }
            >
              Uğ
            </span>
            ur
          </button>
        </h1>

        <p className="mt-4 h-5 text-sm text-[#92908a]" aria-live="polite">
          {active
            ? "playing…"
            : mode === "english"
              ? "tap to hear “oo-er”"
              : "tap to hear it natively"}
        </p>

        <div className="mt-10 flex items-center justify-center gap-6 text-sm text-[#92908a]">
          <button
            type="button"
            className="cursor-pointer hover:text-[#e7e5e0]"
            onClick={() => start("u")}
          >
            oo — slow{active === "u" ? " · playing" : ""}
          </button>
          <button
            type="button"
            className="cursor-pointer hover:text-[#e7e5e0]"
            onClick={() => start("ur")}
          >
            er — quick{active === "ur" ? " · playing" : ""}
          </button>
          <button
            type="button"
            className="cursor-pointer underline decoration-dotted underline-offset-4 hover:text-[#e7e5e0]"
            aria-expanded={noteOpen}
            onClick={() => setNoteOpen(!noteOpen)}
          >
            ğ?
          </button>
        </div>
        <p className={`mt-3 h-5 text-sm text-[#92908a] ${noteOpen ? "" : "invisible"}`}>
          Ğ makes no sound of its own. It just stretches the u.
        </p>

        <p className="font-hero mt-14 max-w-md text-base font-normal text-[#92908a]">
          Uğur is a Turkish name associated with good luck or a favorable omen.
        </p>

        <div className="mt-10 flex items-center justify-center gap-5 text-sm">
          <button
            type="button"
            className={`cursor-pointer ${mode === "english" ? "text-[#e7e5e0] underline underline-offset-4" : "text-[#92908a]"}`}
            onClick={() => setMode("english")}
          >
            “oo-er” — English guide
          </button>
          <button
            type="button"
            className={`cursor-pointer ${mode === "turkish" ? "text-[#e7e5e0] underline underline-offset-4" : "text-[#92908a]"}`}
            onClick={() => setMode("turkish")}
          >
            hear it natively
          </button>
        </div>
      </div>
    </main>
  );
}
