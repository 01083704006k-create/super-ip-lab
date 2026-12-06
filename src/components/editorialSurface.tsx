import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useCinema } from '../cinema/material';
import { clamp01 } from '../motion/motionKit';
import { fitLine } from './cinemaLettering';

let typeMeasure: CanvasRenderingContext2D | null = null;

export function editorialLine(text: string, width: number, cap: number, family: string, weight: number) {
  // 中文字数相同的标题也可能换成宽窄不同的拉丁字形，按镜头实际字库量宽。
  if (typeof document === 'undefined') return fitLine(text, width, cap);
  typeMeasure ??= document.createElement('canvas').getContext('2d');
  if (!typeMeasure) return fitLine(text, width, cap);
  typeMeasure.font = `${weight} 100px ${family}`;
  return Math.min(cap, (width - 3) / Math.max(.1, typeMeasure.measureText(text).width / 100));
}

export function useEditorialShot(nominalFrames = 96) {
  const cinema = useCinema();
  const { durationInFrames } = useVideoConfig();
  const safe = cinema.style.safeArea[cinema.portrait ? 'portrait' : 'landscape'];
  // 章节可以短于独立镜头。只压缩动作时间，文字落定后始终预留一秒。
  const actionFrames = nominalFrames - 24;
  const available = Math.max(1, Math.min(actionFrames, durationInFrames * 24 / cinema.fps - 24));
  return {
    ...cinema, f: actionFrames * clamp01(cinema.frame * 24 / cinema.fps / available),
    pageWidth: cinema.width - safe.left - safe.right,
    pageHeight: cinema.height - safe.top - safe.bottom,
  };
}

export function EditorialSheet({ id, children, texture }: { id: string; children: ReactNode; texture?: ReactNode }) {
  const { style, portrait, ink, paper } = useCinema();
  const safe = style.safeArea[portrait ? 'portrait' : 'landscape'];
  return <AbsoluteFill data-vsk-shot={id} style={{
    overflow: 'hidden', backgroundColor: paper, backgroundImage: style.vignetteCss,
    color: ink, fontFamily: style.typography.bodyFont, lineHeight: 1.22, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere',
  }}>
    {texture}
    <div data-editorial-safe style={{ position: 'absolute', ...safe, paddingTop: 8, display: 'flex', flexDirection: 'column' }}>{children}</div>
  </AbsoluteFill>;
}

export function EditionRule({ label, index }: { label: string; index: string }) {
  const { accent, muted, ink, mono } = useCinema();
  return <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexShrink: 0,
    color: muted, fontSize: 32, fontWeight: 600, whiteSpace: 'nowrap' }}>
    <i aria-hidden style={{ width: 14, height: 14, background: accent }} />
    <span>{label}</span>
    <i aria-hidden style={{ height: 1, flex: 1, background: ink, opacity: .35 }} />
    <span style={{ fontFamily: mono, color: ink }}>{index}</span>
  </div>;
}

export function EditorialHeading({ kicker, index, title, note }: {
  kicker: string; index: string; title: string; note?: string;
}) {
  const { portrait, width, style, display, muted } = useCinema();
  const safe = style.safeArea[portrait ? 'portrait' : 'landscape'];
  const span = width - safe.left - safe.right;
  return <header style={{ flexShrink: 0, marginBottom: portrait ? 29 : 23 }}>
    <EditionRule label={kicker} index={index} />
    <div style={{ marginTop: 13, fontFamily: display, fontWeight: 850, lineHeight: 1.15,
      fontSize: editorialLine(title, span, portrait ? 86 : 94, display, 850), letterSpacing: '-.045em' }}>{title}</div>
    {note && <div style={{ marginTop: 9, fontSize: 34, fontWeight: 500, lineHeight: 1.27, color: muted }}>{note}</div>}
  </header>;
}

export function editorialPanel({ edge, surface, style }: ReturnType<typeof useCinema>): CSSProperties {
  return { border: `2px solid ${edge}`, borderRadius: style.radii.panel, background: surface,
    boxShadow: style.shadows.card, minWidth: 0, minHeight: 0 };
}
