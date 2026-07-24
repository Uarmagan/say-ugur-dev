import { CLIP_MANIFEST, type ClipId } from "./clips";

export interface PlayerState {
  playing: ClipId | null;
}

// Contract shaped for useSyncExternalStore:
// - subscribe takes a zero-arg change notifier and returns an unsubscribe.
// - getState must return the same reference until state actually changes,
//   or React re-renders in a loop.
// - currentTime is deliberately not in PlayerState: it changes every frame
//   while playing. getCurrentTime() reads it outside the store, which is how
//   the tests prove a clip is genuinely running.

let state: PlayerState = { playing: null };
const listeners = new Set<() => void>();
const elements = new Map<ClipId, HTMLAudioElement>();
let current: HTMLAudioElement | null = null;
let preloaded = false;
// Guards stale async callbacks (rejected play() promises, queued "ended"
// events) against clearing a playback they no longer own.
let playToken = 0;

function setPlaying(playing: ClipId | null): void {
  if (state.playing === playing) return;
  state = { playing };
  for (const listener of listeners) listener();
}

function elementFor(clipId: ClipId): HTMLAudioElement {
  let element = elements.get(clipId);
  if (!element) {
    const created = new Audio(CLIP_MANIFEST[clipId].src);
    created.preload = "auto";
    created.addEventListener("ended", () => {
      // created.ended is false again if the clip was already restarted.
      if (state.playing === clipId && created.ended) setPlaying(null);
    });
    elements.set(clipId, created);
    element = created;
  }
  return element;
}

export function preload(): void {
  // Once only: load() aborts in-flight playback, and callers hook this to
  // every first-interaction event they can find.
  if (preloaded) return;
  preloaded = true;
  for (const clipId of Object.keys(CLIP_MANIFEST) as ClipId[]) {
    elementFor(clipId).load();
  }
}

export function play(clipId: ClipId): void {
  const token = ++playToken;
  const element = elementFor(clipId);
  if (current && current !== element) {
    current.pause();
    current.currentTime = 0;
  }
  current = element;
  element.currentTime = 0;
  void element.play().catch(() => {
    // Autoplay refusal or a load failure: don't claim to be playing.
    if (playToken === token && state.playing === clipId) setPlaying(null);
  });
  setPlaying(clipId);
}

export function stop(): void {
  playToken++;
  if (current) {
    current.pause();
    current.currentTime = 0;
  }
  setPlaying(null);
}

export function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

export function getState(): PlayerState {
  return state;
}

export function getCurrentTime(): number {
  return current?.currentTime ?? 0;
}
