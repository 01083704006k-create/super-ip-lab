import { defineCinemaStyle, nordicVault } from '../cinemaStyle';
import meta from './meta.json';

export const nordicMistBlueTokens = defineCinemaStyle(meta, {
  mode: 'light',
  neutral: ['#EFF4FA', '#E5EDF7', '#FFFFFF', '#F6F9FD', '#E2EBF5', '#CDD9EA',
    '#B2C4DC', '#8BA2C2', '#6B82A4', '#566C8E', '#435573', '#17223B'],
  accent: ['#F7FAFF', '#EEF4FF', '#DFEAFE', '#C8DCFD', '#AAC8FB', '#86AFF8',
    '#5D91F4', '#3874EE', '#2563EB', '#1D52CC', '#1844AD', '#162F6E'],
  secondary: '#0891B2', glass: 'rgba(247,250,255,0.86)',
  vignette: 'radial-gradient(ellipse at 52% 40%, transparent 42%, #17223b16 100%)',
  display: "'Inter', 'Noto Sans SC'", radius: 16, vault: { ...nordicVault, hero: nordicVault.detail, detail: nordicVault.hero },
  sound: '干净的电子拨弦与短促确认音',
});
