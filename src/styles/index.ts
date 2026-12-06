import { nordicMistBlueTokens } from './nordic-mist-blue/tokens';
import { langeWarmPaperTokens } from './lange-warm-paper/tokens';
import { crispVioletTokens } from './crisp-violet/tokens';
import { obsidianGlassTokens } from './obsidian-glass/tokens';
import type { VideoStyleTokens } from './types';

export const VIDEO_STYLES: VideoStyleTokens[] = [
  nordicMistBlueTokens,
  langeWarmPaperTokens,
  crispVioletTokens,
  obsidianGlassTokens,
];

export const VIDEO_STYLE_MAP: Record<string, VideoStyleTokens> =
  Object.fromEntries(VIDEO_STYLES.map((style) => [style.id, style]));

export function getVideoStyle(id: string, _edition?: 'editorial'): VideoStyleTokens {
  return VIDEO_STYLE_MAP[id] ?? nordicMistBlueTokens;
}

export * from './types';
export * from './ThemeContext';
export { nordicMistBlueTokens, langeWarmPaperTokens, crispVioletTokens, obsidianGlassTokens };
