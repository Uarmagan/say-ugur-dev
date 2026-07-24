import { preload } from "./audio/player";
import { usePlayerState } from "./audio/usePlayerState";
import { NameHero } from "./components/NameHero";
import { NativeControl } from "./components/NativeControl";
import { PronunciationDialog } from "./components/PronunciationDialog";

const STATUS = {
  "ugur-english": "playing the guide…",
  "ugur-turkish": "playing in Turkish…",
} as const;

export function App() {
  const { playing } = usePlayerState();

  return (
    <main
      onPointerDown={preload}
      onFocus={preload}
      className="flex min-h-screen flex-col items-center justify-center bg-background px-6 text-text"
    >
      <NameHero />

      {/* Announced, not shown: the page stays quiet, screen readers still
          hear which clip started. */}
      <p role="status" className="sr-only">
        {playing ? STATUS[playing] : ""}
      </p>

      <div className="mt-9 flex items-center gap-4 text-sm text-muted">
        <PronunciationDialog />
        <span aria-hidden className="text-rule">
          ·
        </span>
        <NativeControl />
      </div>
    </main>
  );
}
