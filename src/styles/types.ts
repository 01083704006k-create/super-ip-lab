export type VideoAspect = 'landscape' | 'portrait';

export const SEMANTIC_STEPS = [
  'bg1', 'bg2', 'surface3', 'surface4', 'surface5', 'border6', 'border7', 'border8',
  'solid9', 'solid10', 'ink11', 'ink12',
] as const;

export type SemanticRamp = Record<(typeof SEMANTIC_STEPS)[number], string>;
export type SemanticScale = Record<'neutral' | 'accent' | 'success' | 'danger', SemanticRamp>;
export interface MotionSpec {
  revealSeconds: number;
  lagSeconds: Readonly<Record<'near' | 'mid' | 'far', number>>;
}

export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface SpringPreset {
  damping: number;
  stiffness: number;
  mass: number;
}

export interface VideoStyleTokens {
  id: string;
  surfaceMode?: 'light' | 'dark';
  glassOverlay?: string;
  vignetteCss?: string;
  defaultVaultAssets?: { hero: string; detail: string; compare: string; verified: string };
  name: string;
  englishName: string;
  tagline: string;
  category: string;
  suitableTopics: string[];
  colors: {
    canvasBg: string;
    canvasBgAlt: string;
    cardBg: string;
    cardSubtleBg: string;
    inkPrimary: string;
    inkSecondary: string;
    inkCaption: string;
    accent: string;
    accentBright: string;
    accentSoft: string;
    border: string;
    shellDarkStart: string;
    shellDarkEnd: string;
    success: string;
    successSoft: string;
    warn: string;
    warnSoft: string;
    danger: string;
    dangerSoft: string;
    paletteTags: string[];
  };
  typography: {
    displayFont: string;
    bodyFont: string;
    monoFont: string;
    titleWeight: number;
    captionWeight: number;
  };
  radii: {
    card: number;
    panel: number;
    pill: number;
    keycap: number;
    window: number;
  };
  shadows: {
    card: string;
    cardActive: string;
    board: string;
    keycap: string;
    caption: string;
  };
  motion: {
    fps: number;
    springSnappy: SpringPreset;
    springGentle: SpringPreset;
    staggerFrames: number;
  };
  semanticScale?: SemanticScale;
  motionSpec?: MotionSpec;
  safeArea: Record<VideoAspect, SafeAreaInsets>;
  audioBenchmark: {
    bgmStyle: string;
    referenceNote: string;
    targetRmsDbfs: string;
    peakCeilingDbfs: string;
    sfxHints: string[];
  };
  coverGuideline: {
    headlineRule: string;
    accentColor: string;
    safeZoneNote: string;
  };
}
