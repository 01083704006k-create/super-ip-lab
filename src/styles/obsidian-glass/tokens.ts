import { defineCinemaStyle, nightVault } from '../cinemaStyle';
import meta from './meta.json';

export const obsidianGlassTokens = defineCinemaStyle(meta, {
  mode: 'dark',
  neutral: ['#07090F', '#0D111A', '#121826', '#192132', '#212C41', '#2C394E',
    '#394A60', '#4A5E75', '#60788D', '#768FA5', '#ABC0D1', '#F0F5FA'],
  accent: ['#07131C', '#091C29', '#0C2B3C', '#0F3A50', '#14485F', '#1C5971',
    '#256F89', '#2B92B6', '#38BDF8', '#72D4FC', '#AADFFF', '#E2F5FF'],
  secondary: '#F59E0B', glass: 'rgba(18,24,38,0.74)',
  vignette: 'radial-gradient(ellipse at 62% 35%, transparent 27%, #020409b8 100%)',
  display: "'Barlow Semi Condensed', 'Arial Narrow'", radius: 24, vault: nightVault,
  sound: '稀疏合成器低音与短促的玻璃泛音',
});
