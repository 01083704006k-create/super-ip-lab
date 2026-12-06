import { LAG } from '../motion/motionKit';
import { semanticRamp } from './semanticScale';
import type { VideoStyleTokens } from './types';

export const warmVault = {
  hero: 'assets/vault/cinema-desert-monolith.jpg', detail: 'assets/vault/cinema-warm-afternoon.jpg',
  compare: 'assets/vault/cinema-skybridge-horizon.jpg', verified: 'assets/vault/cinema-vault-corridor.jpg',
};
export const nordicVault = {
  hero: 'assets/vault/cinema-glacier-mirror-red.jpg', detail: 'assets/vault/cinema-skybridge-horizon.jpg',
  compare: 'assets/vault/cinema-vault-corridor.jpg', verified: 'assets/vault/cinema-warm-afternoon.jpg',
};
export const editorialVault = {
  hero: 'assets/vault/cinema-glacier-mirror-red.jpg', detail: 'assets/vault/cinema-skybridge-horizon.jpg',
  compare: 'assets/vault/cinema-aerial-metropolis.jpg', verified: 'assets/vault/cinema-desert-monolith.jpg',
};
export const nightVault = {
  hero: 'assets/vault/cinema-aerial-metropolis.jpg', detail: 'assets/vault/cinema-neon-rain.jpg',
  compare: 'assets/vault/dark-mobile-studio.jpg', verified: 'assets/vault/cinema-vault-corridor.jpg',
};

type Ramp = Parameters<typeof semanticRamp>[0];

const signalColors = {
  light: {
    success: semanticRamp(['#F7FCFA', '#EFF8F3', '#DFF2E8', '#CCEADB', '#B2DDC9', '#93CBB3', '#71B599', '#4A997F', '#13775F', '#13664F', '#14543F', '#123B30']),
    danger: semanticRamp(['#FFFBFB', '#FFF4F5', '#FFE8EB', '#FFD8DF', '#FCC5D1', '#F1A9B9', '#E488A0', '#D35D80', '#C52758', '#AC2150', '#931C44', '#54132B']),
  },
  dark: {
    success: semanticRamp(['#0C1614', '#0F201C', '#112E26', '#143D31', '#184C3D', '#205F4D', '#28775F', '#349876', '#51D5A5', '#70E0B7', '#9AE8CE', '#D7F9ED']),
    danger: semanticRamp(['#190F15', '#24121C', '#341925', '#472030', '#59263C', '#713148', '#923F59', '#B64C6C', '#F46F90', '#FA88A1', '#FFABBF', '#FFE0E7']),
  },
};

interface CinemaPalette {
  mode: 'dark' | 'light';
  neutral: Ramp;
  accent: Ramp;
  secondary: string;
  glass: string;
  vignette: string;
  display: string;
  radius: number;
  vault: NonNullable<VideoStyleTokens['defaultVaultAssets']>;
  sound: string;
}

interface StyleDescription {
  id: string; name: string; englishName: string; tagline: string;
  suitableTopics: string[]; suitableForms: string[]; swatches: string[];
}

export function defineCinemaStyle(meta: StyleDescription, palette: CinemaPalette): VideoStyleTokens {
  const neutral = semanticRamp(palette.neutral);
  const accent = semanticRamp(palette.accent);
  const { success, danger } = signalColors[palette.mode];
  const dark = palette.mode === 'dark';
  const shadow = dark ? '0 32px 72px #000a' : '0 20px 52px #372c221c';
  const body = "'Microsoft YaHei UI', 'PingFang SC', system-ui, sans-serif";
  return {
    id: meta.id, name: meta.name, englishName: meta.englishName, tagline: meta.tagline,
    category: meta.suitableForms.join('、'), suitableTopics: meta.suitableTopics,
    surfaceMode: palette.mode, glassOverlay: palette.glass, vignetteCss: palette.vignette,
    defaultVaultAssets: palette.vault, semanticScale: { neutral, accent, success, danger },
    colors: {
      canvasBg: neutral.bg1, canvasBgAlt: neutral.bg2, cardBg: neutral.surface3, cardSubtleBg: neutral.surface4,
      inkPrimary: neutral.ink12, inkSecondary: neutral.ink11, inkCaption: accent.ink11,
      accent: accent.solid9, accentBright: accent.solid10, accentSoft: accent.surface3, border: neutral.border6,
      shellDarkStart: '#101319', shellDarkEnd: '#262933', success: success.solid9, successSoft: success.surface3,
      warn: palette.secondary, warnSoft: neutral.surface5, danger: danger.solid9, dangerSoft: danger.surface3,
      paletteTags: [accent.solid9, palette.secondary, ...meta.swatches.slice(-1)],
    },
    typography: {
      displayFont: palette.display + ', ' + body, bodyFont: body,
      monoFont: "'IBM Plex Mono', 'Cascadia Mono', Consolas, monospace", titleWeight: 900, captionWeight: 700,
    },
    radii: { card: palette.radius, panel: palette.radius, pill: 999, keycap: 9, window: palette.radius },
    shadows: { card: shadow, cardActive: shadow + ', inset 0 1px ' + accent.border8, board: shadow,
      keycap: '0 5px 0 ' + accent.border7, caption: shadow },
    motion: { fps: 24, springSnappy: { damping: 18, stiffness: 170, mass: .8 },
      springGentle: { damping: 22, stiffness: 120, mass: .9 }, staggerFrames: 4 },
    motionSpec: { revealSeconds: .46, lagSeconds: LAG },
    safeArea: { landscape: { top: 64, right: 96, bottom: 132, left: 96 },
      portrait: { top: 210, right: 168, bottom: 440, left: 72 } },
    audioBenchmark: { bgmStyle: palette.sound, referenceNote: '音频由作品工程按镜头节奏装配。',
      targetRmsDbfs: '-20.7 ~ -21.0 dBFS', peakCeilingDbfs: '-3.0 ~ -5.0 dBFS',
      sfxHints: ['转焦时的短促气声', '镜头交接低频落点', '结果落定的短音'] },
    coverGuideline: { headlineRule: '保留一个主物体与一句主标题，数字使用等高字形。', accentColor: accent.solid9,
      safeZoneNote: '主体和关键文字居中取景，竖版留出底部操作区。' },
  };
}
