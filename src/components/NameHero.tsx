import { play, stop } from "../audio/player";
import { usePlayerState } from "../audio/usePlayerState";

export function NameHero() {
  const { playing } = usePlayerState();
  const active = playing === "ugur-english";

  return (
    <h1 className="font-hero text-display font-semibold md:text-hero">
      <button
        type="button"
        aria-label="Play the English guide to Uğur"
        aria-pressed={active}
        className="ease-press cursor-pointer transition-transform duration-[160ms] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accent active:scale-[0.98]"
        onClick={() => (active ? stop() : play("ugur-english"))}
      >
        Uğur
      </button>
    </h1>
  );
}
