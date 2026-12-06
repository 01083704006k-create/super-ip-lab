import { useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { Img, useCurrentFrame, useVideoConfig } from 'remotion';
import { useVideoTheme } from '../styles/ThemeContext';
import { warmVault } from '../styles/cinemaStyle';
import { resolveVaultAsset } from './vault';

export function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export function ease(t: number) {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
}

export function useCinema() {
  const style = useVideoTheme();
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const { colors } = style;
  const dark = style.surfaceMode === 'dark';
  return {
    style, frame, fps, width, height, time: frame / fps, portrait: height > width, dark,
    ink: colors.inkPrimary, muted: colors.inkSecondary, accent: colors.accent,
    secondary: colors.paletteTags[1] ?? colors.accentBright, paper: colors.canvasBg,
    surface: style.glassOverlay ?? colors.cardBg, edge: colors.border,
    mono: style.typography.monoFont, display: style.typography.displayFont, assets: style.defaultVaultAssets ?? warmVault,
  };
}

export function VaultImage({ src, alt = '', style }: { src: string; alt?: string; style?: CSSProperties }) {
  return <Img src={resolveVaultAsset(src)} alt={alt} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', ...style }} />;
}

type AtmosphereMode = 'amber-dust' | 'cyber-pulse' | 'film-grain';

function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function grainTile() {
  const tile = document.createElement('canvas');
  tile.width = tile.height = 120;
  const ctx = tile.getContext('2d')!;
  const pixels = ctx.createImageData(120, 120);
  const noise = seeded(35);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const value = noise() > .48 ? 255 : 0;
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = value;
    pixels.data[i + 3] = Math.round(noise() * 64);
  }
  ctx.putImageData(pixels, 0, 0);
  return tile;
}

export function FilmAtmosphere({ mode = 'amber-dust', intensity = 1 }: { mode?: AtmosphereMode; intensity?: number }) {
  const { width, height, frame, time, accent, secondary, dark } = useCinema();
  const ref = useRef<HTMLCanvasElement>(null);
  const grain = useRef<HTMLCanvasElement | null>(null);
  const motes = useMemo(() => {
    const rand = seeded(1979);
    return Array.from({ length: 78 }, () => ({ x: rand(), y: rand(), z: rand(), phase: rand() * Math.PI * 2 }));
  }, []);
  // 每帧由时间和固定种子重绘，乱序渲染与拖动进度条能重现同一张底片。
  useLayoutEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    const w = ctx.canvas.width, h = ctx.canvas.height;
    ctx.clearRect(0, 0, w, h);
    const gain = Math.max(0, Math.min(2, intensity));
    ctx.save();
    if (mode !== 'film-grain') {
      const tint = mode === 'amber-dust' ? '#EFB96B' : accent;
      const cx = w * (.65 + .11 * Math.sin(time * .33));
      const cy = h * (.33 + .05 * Math.cos(time * .39));
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * .66);
      glow.addColorStop(0, tint);
      glow.addColorStop(1, 'transparent');
      ctx.globalAlpha = (.08 + .035 * Math.sin(time * 1.8)) * gain;
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      for (const dot of motes) {
        const x = (dot.x * w + time * (3 + dot.z * 9) + Math.sin(time * .4 + dot.phase) * 9) % w;
        const y = ((dot.y * h - time * (2 + dot.z * 7)) % h + h) % h;
        ctx.globalAlpha = Math.min(1, (.17 + .5 * dot.z) * (.63 + .37 * Math.sin(time * 2 + dot.phase)) * gain);
        ctx.fillStyle = dot.z > .82 ? secondary : tint;
        ctx.beginPath();
        ctx.arc(x, y, .55 + dot.z * dot.z * 1.7, 0, Math.PI * 2);
        ctx.fill();
        if (mode === 'cyber-pulse' && dot.z > .73) ctx.fillRect(x - 8, y, 16, .65);
      }
    }
    grain.current ??= grainTile();
    const pattern = ctx.createPattern(grain.current, 'repeat');
    if (pattern) {
      const ox = (frame * 37) % 120, oy = (frame * 53) % 120;
      ctx.translate(-ox, -oy);
      ctx.globalAlpha = Math.min(1, (mode === 'film-grain' ? .68 : (dark ? .19 : .14)) * gain);
      ctx.fillStyle = pattern;
      ctx.fillRect(ox, oy, w, h);
    }
    ctx.restore();
  }, [width, height, frame, time, mode, intensity, motes, accent, secondary, dark]);
  return <canvas aria-hidden="true" ref={ref} width={Math.round(width / 2)} height={Math.round(height / 2)}
    style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} />;
}

export function WaveRail({ color, style }: { color?: string; style?: CSSProperties }) {
  const { time, accent } = useCinema();
  const bars = Array.from({ length: 96 }, (_, i) => {
    const envelope = .22 + .78 * Math.pow(Math.sin(Math.PI * i / 95), 1.3);
    const beat = Math.abs(Math.sin(i * .31 - time * 5) * Math.cos(i * .077 + time * 2.4));
    const height = 1.4 + 18 * envelope * beat;
    return 'M' + (i * 4 + 2) + ' ' + (21 - height).toFixed(2) + 'v' + (height * 2).toFixed(2);
  });
  return <svg aria-hidden="true" viewBox="0 0 384 42" preserveAspectRatio="none" style={{ width: '100%', height: 40, ...style }}>
    <path d={bars.join('')} stroke={color ?? accent} strokeWidth="1.05" strokeLinecap="round" />
  </svg>;
}
