import { useSyncExternalStore } from "react";
import { getState, subscribe, type PlayerState } from "./player";

// The one place React observes the player. Components derive everything
// from this state and never mirror it into their own.
export function usePlayerState(): PlayerState {
  return useSyncExternalStore(subscribe, getState);
}
