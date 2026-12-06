import { LAG } from '../../motion/motionKit';
import { warmVault } from '../cinemaStyle';
import { semanticRamp } from '../semanticScale';
import type { VideoStyleTokens } from '../types';

export const langeWarmPaperTokens: VideoStyleTokens = {
  id: 'lange-warm-paper',
  name: '蓝哥暖纸电影',
  surfaceMode: 'light',
  glassOverlay: 'rgba(255,250,240,0.82)',
  vignetteCss: 'radial-gradient(ellipse at 56% 44%, transparent 38%, #85623e29 100%)',
  defaultVaultAssets: warmVault,
  englishName: 'Lan Ge Warm Paper',
  tagline: '铜制旋钮、磨砂铝与翡翠玻璃融进暖纸，声波随设备动作起伏。',
  category: 'AI 工具、架构图解与实操教程',
  suitableTopics: ['AI 工具教程', '架构分层', '产品功能演示', '效率技巧盘点'],
  colors: {
    canvasBg: '#FAF6EE', canvasBgAlt: '#F3EDE1',
    cardBg: '#FFFFFF', cardSubtleBg: '#FAF6EE',
    inkPrimary: '#18191F', inkSecondary: '#5B564D', inkCaption: '#5B564D',
    accent: '#EA580C', accentBright: '#EA580C', accentSoft: '#FFF2E8',
    border: '#E4DDD0',
    shellDarkStart: '#18191F', shellDarkEnd: '#37332E',
    success: '#0D9488', successSoft: '#E9F7F5',
    warn: '#BE123C', warnSoft: '#FFE8EC',
    danger: '#BE123C', dangerSoft: '#FFE8EC',
    paletteTags: ['#EA580C', '#5B564D'],
  },
  semanticScale: {
    neutral: semanticRamp(['#FAF6EE', '#F3EDE1', '#FFFFFF', '#F7F2E9', '#EEE6D9', '#E4DDD0',
      '#CFC6B6', '#AA9D8B', '#8B8070', '#746959', '#5B564D', '#18191F']),
    accent: semanticRamp(['#FFFCF8', '#FFF8F2', '#FFF2E8', '#FFE5D1', '#FFDAC0', '#FBC5A3',
      '#F3A77B', '#EC8850', '#EA580C', '#C74A0A', '#A33B08', '#5A260F']),
    success: semanticRamp(['#F9FDFC', '#F1FAF8', '#E9F7F5', '#D6F0EA', '#C1E6DE', '#A4D7CC',
      '#7CC2B8', '#4EAEA2', '#0D9488', '#0B8076', '#086B62', '#104541']),
    danger: semanticRamp(['#FFFAFB', '#FFF4F6', '#FFE8EC', '#FFDBE2', '#FCCCD5', '#F4B4C2',
      '#E891A5', '#DB617F', '#BE123C', '#AA1036', '#971131', '#570D24']),
  },
  typography: {
    displayFont: "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif",
    bodyFont: "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei UI', system-ui, sans-serif",
    monoFont: "'Cascadia Mono', Consolas, monospace",
    titleWeight: 900, captionWeight: 750,
  },
  radii: { card: 22, panel: 28, pill: 999, keycap: 13, window: 20 },
  shadows: {
    card: '0 12px 28px rgba(50, 39, 26, 0.08)',
    cardActive: '0 16px 32px rgba(50, 39, 26, 0.12), 0 4px 0 #EA580C',
    board: '0 22px 54px rgba(50, 39, 26, 0.10)',
    keycap: '0 6px 0 #C74A0A, 0 12px 22px rgba(50, 39, 26, 0.12)',
    caption: '0 12px 30px rgba(50, 39, 26, 0.10)',
  },
  motion: {
    fps: 24,
    springSnappy: { damping: 18, stiffness: 170, mass: 0.8 },
    springGentle: { damping: 22, stiffness: 120, mass: 0.9 },
    staggerFrames: 4,
  },
  motionSpec: { revealSeconds: 0.48, lagSeconds: LAG },
  safeArea: {
    landscape: { top: 64, right: 96, bottom: 132, left: 96 },
    portrait: { top: 210, right: 168, bottom: 440, left: 72 },
  },
  audioBenchmark: {
    bgmStyle: '克制的教学轻节拍，保留口播动态，重要动作才给提示音',
    referenceNote: '画面演示不附带声音素材。旁白优先，按作品核对素材授权。',
    targetRmsDbfs: '-20.7 ~ -21.0 dBFS',
    peakCeilingDbfs: '-3.0 ~ -5.0 dBFS',
    sfxHints: ['标题扫字轻风声', '清单接触轻击', '收尾印章低频轻触'],
  },
  coverGuideline: {
    headlineRule: '只留一个大数字或一句结论，焦糖橙仅强调一个对象',
    accentColor: '#EA580C',
    safeZoneNote: '横竖画幅均避开平台边栏和底部字幕区域',
  },
};
