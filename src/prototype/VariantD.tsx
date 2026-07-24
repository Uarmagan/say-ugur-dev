// PROTOTYPE variant D — "Still". The reaction round: A's quiet layout, quieter
// still, on B's ground and hero scale. No mode toggle — the name plays the
// guide, a small speaker button plays the native clip. The U/Ğ/UR breakdown and
// the meaning line move off the page into a dialog behind the pronunciation line.
import { useEffect, useState } from "react";
import type { ProtoPlayback } from "./PrototypePage";

const PRESS =
  "cursor-pointer transition-transform duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98]";

export function VariantD({ active, start, stop }: ProtoPlayback) {
  const [breakdownOpen, setBreakdownOpen] = useState(false);

  useEffect(() => {
    if (!breakdownOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setBreakdownOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [breakdownOpen]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#1a1a19] px-6 text-[#ecebe6]">
      <style>{`
        .proto-dialog, .proto-backdrop {
          transition: opacity 200ms cubic-bezier(0.23,1,0.32,1), transform 200ms cubic-bezier(0.23,1,0.32,1);
        }
        @starting-style {
          .proto-backdrop { opacity: 0; }
          .proto-dialog { opacity: 0; transform: scale(0.96); }
        }
        @media (prefers-reduced-motion: reduce) {
          .proto-dialog { transition: opacity 200ms ease; transform: none; }
        }
      `}</style>

      <div className="text-center">
        <h1 className="font-hero text-display font-semibold md:text-[7.5rem]">
          <button
            type="button"
            className="cursor-pointer transition-[transform,color] duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#9db8c6]"
            onClick={() => (active === "hero" ? stop() : start("hero"))}
          >
            Uğur
          </button>
        </h1>

        <div className="mt-9 flex items-center justify-center gap-4 text-sm text-[#8f8d86]">
          <button
            type="button"
            className={`${PRESS} underline decoration-dotted decoration-[#8f8d86]/50 underline-offset-4 hover:text-[#ecebe6]`}
            onClick={() => setBreakdownOpen(true)}
          >
            see the pronunciation
          </button>
          <span aria-hidden className="text-[#3a3a38]">
            ·
          </span>
          <button
            type="button"
            aria-label="Hear it natively, in Turkish"
            aria-pressed={active === "native"}
            className="group flex cursor-pointer items-center gap-2 transition-[color,transform] duration-[160ms] ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-[#ecebe6] active:scale-[0.98]"
            onClick={() => (active === "native" ? stop() : start("native"))}
          >
            <img
              src="/flag-tr.svg"
              alt=""
              aria-hidden
              className={`h-3 w-[18px] rounded-[2px] transition-opacity duration-[160ms] ${
                active === "native"
                  ? "opacity-100"
                  : "opacity-70 group-hover:opacity-100 group-focus-visible:opacity-100"
              }`}
            />
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`size-[18px] ${
                active === "native" ? "text-[#9db8c6]" : ""
              }`}
            >
              <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298Z" />
              <path d="M16 9a5 5 0 0 1 0 6" />
              <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
            </svg>
          </button>
        </div>
      </div>

      {breakdownOpen && (
        <div
          className="proto-backdrop fixed inset-0 z-10 grid place-items-center bg-black/50 p-6"
          onClick={() => setBreakdownOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="How to say Uğur"
            className="proto-dialog w-full max-w-sm rounded-2xl bg-[#232322] p-7 text-left shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="pb-4 text-sm text-[#8f8d86]">
              sounds like <span className="text-[#ecebe6]">“oo-er”</span>
            </p>
            <button
              type="button"
              className={`${PRESS} flex w-full items-baseline gap-5 py-3 text-left hover:text-white`}
              onClick={() => start("u")}
            >
              <span className="font-hero w-12 text-xl font-semibold">U</span>
              <span className="text-sm text-[#8f8d86]">
                slow “oo”, held long{active === "u" ? " — playing…" : ""}
              </span>
            </button>
            <div className="flex w-full items-baseline gap-5 py-3">
              <span className="font-hero w-12 text-xl font-semibold">Ğ</span>
              <span className="text-sm text-[#8f8d86]">
                no sound of its own — it just stretches the u
              </span>
            </div>
            <button
              type="button"
              className={`${PRESS} flex w-full items-baseline gap-5 py-3 text-left hover:text-white`}
              onClick={() => start("ur")}
            >
              <span className="font-hero w-12 text-xl font-semibold">UR</span>
              <span className="text-sm text-[#8f8d86]">
                quick “er”{active === "ur" ? " — playing…" : ""}
              </span>
            </button>
            <p className="font-hero mt-6 border-t border-[#2f2f2d] pt-5 text-sm font-normal text-[#8f8d86]">
              Uğur is a Turkish name associated with good luck or a favorable omen.
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
