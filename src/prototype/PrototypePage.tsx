// PROTOTYPE — throwaway. Three dark variants of the pronunciation page,
// switchable via ?variant= on the / route (a=Quiet, b=Glow, c=Ledger).
// Ticket: .scratch/build-v1/issues/03-visual-prototype.md. Delete after the
// reaction is recorded; the winner gets rebuilt properly in build-page.
import { useEffect, useState } from "react";
import { MODE_CLIP, type Mode } from "../audio/clips";
import * as player from "../audio/player";
import { usePlayerState } from "../audio/usePlayerState";
import { VariantA } from "./VariantA";
import { VariantB } from "./VariantB";
import { VariantC } from "./VariantC";
import { VariantD } from "./VariantD";

export type ProtoMode = Mode;
export type ProtoControl = "hero" | "u" | "ur" | "native";

export interface ProtoPlayback {
  mode: ProtoMode;
  setMode: (mode: ProtoMode) => void;
  active: ProtoControl | null;
  start: (control: ProtoControl) => void;
  stop: () => void;
}

function useProtoPlayback(): ProtoPlayback {
  const [mode, setMode] = useState<ProtoMode>("english");
  const [lastControl, setLastControl] = useState<ProtoControl | null>(null);
  const { playing } = usePlayerState();

  const start = (control: ProtoControl) => {
    // Phasing fallback: no segment clips yet, so u/ur play the full guide.
    const clip =
      control === "hero"
        ? MODE_CLIP[mode]
        : control === "native"
          ? "ugur-turkish"
          : "ugur-english";
    setLastControl(control);
    player.play(clip);
  };

  return {
    mode,
    setMode,
    active: playing !== null ? lastControl : null,
    start,
    stop: player.stop,
  };
}

const VARIANTS = [
  { key: "a", name: "Quiet", Component: VariantA },
  { key: "b", name: "Glow", Component: VariantB },
  { key: "c", name: "Ledger", Component: VariantC },
  { key: "d", name: "Still", Component: VariantD },
];

export function PrototypePage() {
  const [variantKey, setVariantKey] = useState(
    () => new URLSearchParams(window.location.search).get("variant") ?? "a",
  );
  const playback = useProtoPlayback();

  const index = Math.max(
    0,
    VARIANTS.findIndex((v) => v.key === variantKey),
  );
  const variant = VARIANTS[index];

  const cycle = (step: number) => {
    const next = VARIANTS[(index + step + VARIANTS.length) % VARIANTS.length];
    window.history.replaceState(null, "", `?variant=${next.key}`);
    setVariantKey(next.key);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest("input, textarea, [contenteditable]")) return;
      if (event.key === "ArrowLeft") cycle(-1);
      if (event.key === "ArrowRight") cycle(1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  return (
    <>
      <div
        className="contents"
        onPointerDown={player.preload}
        onFocus={player.preload}
      >
        <variant.Component {...playback} />
      </div>
      <div className="fixed bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#f3f1ec] px-4 py-2 text-sm text-[#1a1a19] shadow-lg">
        <button type="button" onClick={() => cycle(-1)} aria-label="Previous variant">
          ←
        </button>
        <span className="min-w-24 text-center font-medium">
          {variant.key.toUpperCase()} — {variant.name}
        </span>
        <button type="button" onClick={() => cycle(1)} aria-label="Next variant">
          →
        </button>
      </div>
    </>
  );
}
