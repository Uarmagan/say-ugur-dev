import { play, stop } from "../audio/player";
import { usePlayerState } from "../audio/usePlayerState";

export function NativeControl() {
  const { playing } = usePlayerState();
  const active = playing === "ugur-turkish";

  return (
    <button
      type="button"
      aria-label="Hear it natively, in Turkish"
      aria-pressed={active}
      data-playing={active || undefined}
      className="press tap group flex items-center gap-2 rounded-sm [--press-scale:0.94] hover:text-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      onClick={() => (active ? stop() : play("ugur-turkish"))}
    >
      <img
        src="/flag-tr.svg"
        alt=""
        aria-hidden
        className="h-3 w-[18px] rounded-[2px] opacity-70 transition-opacity duration-[160ms] group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[playing]:opacity-100"
      />
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[18px] transition-colors duration-[160ms] group-data-[playing]:text-accent"
      >
        <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298Z" />
        <path d="M16 9a5 5 0 0 1 0 6" />
        <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
      </svg>
    </button>
  );
}
