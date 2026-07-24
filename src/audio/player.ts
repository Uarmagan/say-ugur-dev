import type { ClipId } from "./clips";

export interface PlayerState {
  playing: ClipId | null;
}

// Contract shaped for useSyncExternalStore:
// - subscribe takes a zero-arg change notifier and returns an unsubscribe.
// - getState must return the same reference until state actually changes,
//   or React re-renders in a loop.
// - currentTime is deliberately not in PlayerState: it changes every frame
//   while playing. The sync experiment polls getCurrentTime() in its own
//   rAF loop instead of subscribing to it.

const IDLE_STATE: PlayerState = { playing: null };

export function preload(): void {}

export function play(_clipId: ClipId): void {}

export function stop(): void {}

export function subscribe(_onChange: () => void): () => void {
  return () => {};
}

export function getState(): PlayerState {
  return IDLE_STATE;
}

export function getCurrentTime(): number {
  return 0;
}
