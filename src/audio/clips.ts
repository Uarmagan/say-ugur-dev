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

export type Segment = "u" | "ur";

// Phasing fallback: until oo-slow and er-quick are recorded, both rows of the
// pronunciation dialog play the full English guide.
export function segmentClip(segment: Segment): ClipId {
  const wanted = segment === "u" ? "oo-slow" : "er-quick";
  return wanted in CLIP_MANIFEST ? (wanted as ClipId) : "ugur-english";
}
