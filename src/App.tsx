import { preload } from "./audio/player";
import { usePlayerState } from "./audio/usePlayerState";
import { NameHero } from "./components/NameHero";
import { NameMascot } from "./components/NameMascot";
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
      // A pointer crossing the page is the earliest interaction there is, and
      // the walk to the name costs hundreds of ms we would otherwise spend
      // fetching after the click. preload() returns on a boolean after the
      // first call, so the repeats are free.
      onPointerMove={preload}
      onPointerDown={preload}
      onFocus={preload}
      // svh, not vh: on a phone 100vh is the viewport with the address bar
      // hidden, so the page ends up taller than what you can see and scrolls
      // for no reason. svh is the height with the bar showing, so it always
      // fits — and because nothing scrolls, the bar never hides and the
      // centred content never shifts.
      className="flex min-h-svh flex-col items-center justify-center bg-background px-6 text-text"
    >
      <NameHero />

      {/* Announced, not shown: the page stays quiet, screen readers still
          hear which clip started. */}
      <p role="status" className="sr-only">
        {playing ? STATUS[playing] : ""}
      </p>

      <div className="mt-10 flex items-center gap-4 text-sm text-muted md:mt-11">
        <PronunciationDialog />
        <span aria-hidden className="text-rule">
          ·
        </span>
        <NativeControl />
      </div>

      <NameMascot />
    </main>
  );
}
