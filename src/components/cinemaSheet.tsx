import type { ComponentProps, ReactNode } from 'react';
import { Freeze, useVideoConfig } from 'remotion';
import { FilmAtmosphere, useCinema, WaveRail } from '../cinema/material';
import { EditorialSheet, editorialLine } from './editorialSurface';

// 颗粒与声波也按局部帧号落定，拖动、乱序导出和章节内取帧看到同一张底片。
function ReadingHold({ children }: { children: ReactNode }) {
  const { durationInFrames } = useVideoConfig();
  const end = Math.max(0, durationInFrames - 24);
  return <Freeze frame={end} active={frame => frame >= end}>{children}</Freeze>;
}

export function StillWave(props: ComponentProps<typeof WaveRail>) {
  return <ReadingHold><WaveRail {...props} /></ReadingHold>;
}

export function CinemaSheet({ id, children }: { id: string; children: ReactNode }) {
  const { accent, ink, paper, dark } = useCinema();
  return <EditorialSheet id={id} texture={<>
    <div aria-hidden style={{ position: 'absolute', inset: 0, background: [
      `radial-gradient(ellipse at 69% 44%,color-mix(in srgb,${accent} ${dark ? 18 : 11}%,transparent),transparent 64%)`,
      `linear-gradient(142deg,color-mix(in srgb,${paper} 87%,white),transparent 43%,color-mix(in srgb,${ink} 5%,transparent))`,
    ].join(','), boxShadow: `inset 0 0 105px ${dark ? '#0006' : '#221b1810'}` }} />
    <ReadingHold><FilmAtmosphere mode="film-grain" intensity={dark ? .34 : .40} /></ReadingHold>
  </>}>{children}</EditorialSheet>;
}

export function CinemaMasthead({ label, index, title }: { label: string; index: string; title?: string }) {
  const { width, portrait, style, ink, muted, mono, display } = useCinema();
  const safe = style.safeArea[portrait ? 'portrait' : 'landscape'];
  const span = width - safe.left - safe.right;
  return <header style={{ flexShrink: 0, marginBottom: portrait ? 26 : 22, borderTop: `2px solid ${ink}`, paddingTop: 14 }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 20 }}>
      <b style={{ fontSize: editorialLine(label, span * .57, 28, display, 720), fontFamily: display, fontWeight: 720 }}>{label}</b>
      <span style={{ color: muted, whiteSpace: 'nowrap', fontFamily: mono, fontWeight: 600, letterSpacing: '.045em',
        fontSize: editorialLine(index, span * .36, 23, mono, 600) }}>{index}</span>
    </div>
    {title && <div style={{ marginTop: 9, color: ink, fontFamily: display, fontWeight: 850, letterSpacing: '-.055em',
      fontSize: editorialLine(title, span, portrait ? 79 : 82, display, 850), lineHeight: 1.13 }}>{title}</div>}
  </header>;
}
