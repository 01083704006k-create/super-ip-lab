import { AbsoluteFill } from 'remotion';
import { ease, FilmAtmosphere, mix, useCinema, VaultImage, WaveRail } from '../cinema/material';
import { clipRevealStyle, dampedStep } from '../motion/motionKit';
import { fitLine, specularFill } from './cinemaLettering';

export interface KineticHookHeroProps {
  eyebrow?: string;
  focus?: string;
  takeaway?: string;
  thumbnailSrc?: string;
}

export const defaultKineticHookHeroProps = {
  eyebrow: '工作流实验 / 01',
  focus: '3 步',
  takeaway: '把重复操作交给工作流',
};

export function KineticHookHero({
  eyebrow = defaultKineticHookHeroProps.eyebrow, focus = defaultKineticHookHeroProps.focus,
  takeaway = defaultKineticHookHeroProps.takeaway, thumbnailSrc,
}: KineticHookHeroProps) {
  const { portrait, frame, time, fps, width, height, dark, paper, ink, accent, muted, mono, display, assets, style } = useCinema();
  const reveal = ease((time - .09) / (style.motionSpec?.revealSeconds ?? .48));
  const settle = dampedStep(Math.max(0, time - .11), { omega: 12 });
  const photoSize = portrait ? { left: '-12%', top: '4%', width: '124%', height: '47%' }
    : { left: '37%', top: '-8%', width: '74%', height: '107%' };
  const lens = portrait ? { x: .53, y: .30, radius: .355 } : { x: .738, y: .442, radius: .218 };
  const radius = width * lens.radius;
  const cx = width * lens.x;
  const cy = height * lens.y;
  const safe = style.safeArea[portrait ? 'portrait' : 'landscape'];
  const margin = Math.max(width * .066, safe.left);
  const textWidth = Math.min(width * (portrait ? .851 : .545), width - safe.left - safe.right);
  const fontSize = fitLine(focus, textWidth, portrait ? 264 : 316);
  const second = Math.floor(time);
  const timecode = [Math.floor(second / 3600), Math.floor(second / 60) % 60, second % 60, frame - Math.floor(second * fps)]
    .map(n => String(n).padStart(2, '0')).join(':');
  return (
    <AbsoluteFill data-cinema-hook style={{ overflow: 'hidden', backgroundColor: paper, color: ink, fontFamily: display }}>
      <div style={{ position: 'absolute', ...photoSize,
        maskImage: `radial-gradient(ellipse ${dark ? '68% 68%' : '58% 60%'} at 50% 50%,#000 35%,rgba(0,0,0,.96) 56%,transparent 91%),linear-gradient(90deg,transparent,#000 13%,#000 91%,transparent)`,
        maskComposite: 'intersect',
      }}>
        <VaultImage src={thumbnailSrc || assets.hero} style={{
          objectFit: 'cover', objectPosition: portrait || dark ? '50% 64%' : '48% 50%',
          transform: `scale(${1.035 + time * .027}) translate(${Math.sin(time * .36) * 1.1}%,${-.32 * time}%)`,
          filter: `blur(${mix(1.9, 0, ease(time / 1.24))}px) saturate(${dark ? 1.06 : .96})`,
        }} />
      </div>
      <AbsoluteFill aria-hidden style={{
        opacity: dark ? .18 : .20, backgroundSize: '76px 76px',
        backgroundImage: `linear-gradient(to right,${muted} 1px, transparent 1px),linear-gradient(to bottom,${muted} 1px,transparent 1px)`,
        maskImage: `radial-gradient(ellipse at ${lens.x * 100}% ${lens.y * 100}%,transparent 18%,#000 47%,transparent 72%)`,
      }} />
      <svg aria-hidden viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
        <g transform={`translate(${cx} ${cy})`} fill="none">
          <g transform={`rotate(${time * 6 - 28})`} opacity={dark ? .63 : .48}>
            <circle r={radius} stroke={muted} strokeWidth="1.4" strokeDasharray={`${radius * .85} ${radius * .13} ${radius * .22} ${radius * .26}`} />
            <circle r={radius + 11} stroke={accent} strokeWidth="4" pathLength="100" strokeDasharray="9 91" />
          </g>
          {Array.from({ length: 48 }, (_, i) => (
            <path key={i} d={`M0 ${-radius - 19}v${i % 6 ? 5 : 14}`} stroke={i % 6 ? muted : accent}
              strokeWidth={i % 6 ? 1 : 2} opacity={i % 6 ? .38 : .85} transform={`rotate(${i * 7.5})`} />
          ))}
        </g>
      </svg>
      <div style={{ position: 'absolute', left: margin, top: height * (portrait ? .477 : .271), width: textWidth }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 25, color: dark ? accent : muted,
          fontFamily: mono, fontSize: portrait ? 30 : 27, letterSpacing: 3, fontWeight: 650,
        }}><i style={{ width: 56, height: 4, background: accent }} />{eyebrow}</div>
        <div style={{ ...clipRevealStyle(reveal), padding: '10px 5px 18px 0', marginTop: 12 }}>
          <div style={{
            ...specularFill(time, dark ? '#a9c4d4' : ink, dark ? '#ffffff' : accent),
            fontFamily: display, fontSize, fontWeight: 950, lineHeight: 1.16, whiteSpace: 'nowrap',
            letterSpacing: '-.075em', transformOrigin: 'left 75%',
            transform: `translateY(${(1 - settle) * 35}px) scaleX(${.96 + settle * .04})`,
          }}>{focus}</div>
        </div>
        <div style={{
          ...clipRevealStyle(ease((time - .36) / .46), 'up'), width: '100%',
          fontSize: fitLine(takeaway, textWidth, portrait ? 50 : 51), color: ink, fontWeight: 700, lineHeight: 1.35,
        }}>{takeaway}</div>
      </div>
      <FilmAtmosphere mode={dark ? 'cyber-pulse' : 'amber-dust'} intensity={.57} />
      <div style={{
        position: 'absolute', left: margin, right: width * .067, bottom: height * (portrait ? .144 : .084),
        borderTop: `1px solid color-mix(in srgb,${ink} 36%,transparent)`,
        paddingTop: 13, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 23,
      }}>
        <span style={{ font: `650 ${portrait ? 29 : 26}px ${mono}`, color: muted, letterSpacing: 2, whiteSpace: 'nowrap' }}>
          TC &nbsp;{timecode}
        </span>
        <WaveRail color={accent} style={{ width: portrait ? '51%' : '40%', height: portrait ? 54 : 46 }} />
      </div>
    </AbsoluteFill>
  );
}
