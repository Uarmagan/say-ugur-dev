// PROTOTYPE — throwaway. Three dark variants of the pronunciation page,
// switchable via ?variant= on the / route (a=Quiet, b=Glow, c=Ledger).
// Ticket: .scratch/build-v1/issues/03-visual-prototype.md. Delete after the
// reaction is recorded; the winner gets rebuilt properly in build-page.
import { useEffect, useRef, useState } from "react";
import { VariantA } from "./VariantA";
import { VariantB } from "./VariantB";
import { VariantC } from "./VariantC";
import { VariantD } from "./VariantD";

export type ProtoMode = "english" | "turkish";
export type ProtoControl = "hero" | "u" | "ur" | "native";

export interface ProtoPlayback {
  mode: ProtoMode;
  setMode: (mode: ProtoMode) => void;
  active: ProtoControl | null;
  start: (control: ProtoControl) => void;
  stop: () => void;
}

const CLIP_SRC: Record<ProtoMode, string> = {
  english: "/audio/ugur-english.mp3",
  turkish: "/audio/ugur-turkish.mp3",
};

function useProtoPlayback(): ProtoPlayback {
  const [mode, setMode] = useState<ProtoMode>("english");
  const [active, setActive] = useState<ProtoControl | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const stop = () => {
    audioRef.current?.pause();
    audioRef.current = null;
    setActive(null);
  };

  const start = (control: ProtoControl) => {
    stop();
    // Phasing fallback: no segment clips yet, so u/ur play the full guide.
    const clipMode =
      control === "hero" ? mode : control === "native" ? "turkish" : "english";
    const audio = new Audio(CLIP_SRC[clipMode]);
    audio.onended = () => setActive(null);
    void audio.play();
    audioRef.current = audio;
    setActive(control);
  };

  return { mode, setMode, active, start, stop };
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
      <variant.Component {...playback} />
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
