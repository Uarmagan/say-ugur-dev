export interface ClipDefinition {
  src: `/audio/${string}.mp3`;
  label: string;
}

export const CLIP_MANIFEST = {
  "ugur-english": {
    src: "/audio/ugur-english.mp3",
    label: "oo-er — English guide",
  },
  "ugur-turkish": {
    src: "/audio/ugur-turkish.mp3",
    label: "Uğur — native Turkish",
  },
} as const satisfies Record<string, ClipDefinition>;

export type ClipId = keyof typeof CLIP_MANIFEST;

export type Mode = "english" | "turkish";

export const MODE_CLIP: Record<Mode, ClipId> = {
  english: "ugur-english",
  turkish: "ugur-turkish",
};
