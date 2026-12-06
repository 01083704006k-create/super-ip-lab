export const FORMAT_IDS = ['16:9', '9:16'] as const;

export type VideoFormat = (typeof FORMAT_IDS)[number];

export const VIDEO_FORMATS = {
  '16:9': { width: 1920, height: 1080, suffix: 'landscape' },
  '9:16': { width: 1080, height: 1920, suffix: 'portrait' },
} as const satisfies Record<VideoFormat, { width: number; height: number; suffix: string }>;

export function compositionId(id: string, format: VideoFormat): string {
  return `${id}-${VIDEO_FORMATS[format].suffix}`;
}
