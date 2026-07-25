interface ClipDefinition {
  src: `/audio/${string}.mp3`;
}

export const CLIP_MANIFEST = {
  "ugur-english": {
    src: "/audio/ugur-english.mp3",
  },
  "ugur-turkish": {
    src: "/audio/ugur-turkish.mp3",
  },
} as const satisfies Record<string, ClipDefinition>;

export type ClipId = keyof typeof CLIP_MANIFEST;
