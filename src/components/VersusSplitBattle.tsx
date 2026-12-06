import { Check } from 'lucide-react';
import { VaultImage } from '../cinema/material';
import { bump, ease, seg } from '../motion/motionKit';
import { CinemaMasthead, CinemaSheet, StillWave } from './cinemaSheet';
import { editorialLine, useEditorialShot } from './editorialSurface';

type Side = 'left' | 'right';
type Dimension = { label: string; left: number; right: number };

export interface VersusSplitBattleProps {
  heading?: string;
  leftName?: string;
  leftScore?: number;
  rightName?: string;
  rightScore?: number;
  verdict?: string;
  winner?: Side;
  dimensions?: Dimension[];
  scoreLabel?: string;
  scoreUnit?: string;
  footerLabel?: string;
}

export const defaultVersusSplitBattleProps = {
  heading: '同一批任务，两种解法', leftName: '远程控制', leftScore: 74, rightName: '本地引擎', rightScore: 90,
  verdict: '高频批处理，优先选本地引擎。', winner: 'right' as Side,
  dimensions: [{ label: '启动速度', left: 64, right: 94 }, { label: '批量产出', left: 82, right: 88 }, { label: '离线能力', left: 76, right: 88 }],
  scoreLabel: '综合得分', scoreUnit: '分', footerLabel: '三项等权评分 · 演示样本',
};

function OpticalRail({ winner, shot }: { winner: Side; shot: ReturnType<typeof useEditorialShot> }) {
  const { f, portrait, muted, accent, mono, ink } = shot;
  // 镜头先朝反侧蓄力，再甩过胜出侧的焦点刻度，最后低速回扫。
  const scan = .49 - .21 * seg(f, 0, 10, ease.process) + .64 * seg(f, 10, 23, ease.travel)
    - .055 * seg(f, 23, 29, ease.reveal) - .20 * seg(f, 29, 65, ease.camera);
  const position = (winner === 'left' ? 1 - scan : scan) * 100;
  return <div aria-hidden style={{ position: 'relative', display: 'flex', flexDirection: portrait ? 'row' : 'column',
    alignItems: 'center', justifyContent: 'space-between', justifySelf: 'center', alignSelf: 'center',
    width: portrait ? '81%' : 48, height: portrait ? 39 : '79%', gap: 12, font: `600 19px ${mono}`, color: muted }}>
    <span>A</span>
    <div style={{ position: 'relative', flex: 1, ...(portrait ? { height: 13 } : { width: 13 }),
      background: `repeating-linear-gradient(${portrait ? 90 : 0}deg,transparent 0 8px,${muted} 8px 9px)` }}>
      <div style={{ position: 'absolute', ...(portrait ? { left: 0, right: 0, height: 4, top: '62%' } : { top: 0, bottom: 0, width: 4, left: '62%' }),
        borderRadius: 2, background: 'linear-gradient(105deg,#697479,#f3f4ef 48%,#777e83)', boxShadow: '1px 1px 3px #0005' }} />
      <i data-optical-head style={{ position: 'absolute', left: portrait ? `${position}%` : '64%', top: portrait ? '64%' : `${position}%`,
        width: portrait ? 16 : 36, height: portrait ? 32 : 16, transform: 'translate(-50%,-50%)', borderRadius: 3,
        border: `1px solid ${ink}`, background: 'linear-gradient(115deg,#5c656c,#edf0ec 48%,#909a9c 65%,#48535a)',
        boxShadow: `0 2px 4px #0007,0 0 13px color-mix(in srgb,${accent} 50%,transparent)` }} />
    </div>
    <span>B</span>
  </div>;
}

function ScorePanel({ side, name, score, label, unit, dimensions, winner, shot }: {
  side: Side; name: string; score: number; label: string; unit: string;
  dimensions: Dimension[]; winner: Side; shot: ReturnType<typeof useEditorialShot>;
}) {
  const { f, ink, muted, accent, mono, display, portrait, dark, paper, assets, style, pageWidth } = shot;
  const champion = winner === side;
  const sign = side === 'left' ? 1 : -1;
  const focus = seg(f, 33, 65, ease.camera);
  const stamp = seg(f, 56, 68, ease.fall);
  const rebound = bump(f, 68, 4);
  const border = champion ? `color-mix(in srgb,${accent} ${36 + 57 * focus}%,#929a99)` : '#909894';
  const tint = champion ? accent : muted;
  const nameWidth = portrait ? pageWidth - 148 : (pageWidth - 160) / 2 - 68;
  const count = Math.round((Number.isFinite(score) ? score : 0) * seg(f, 5, 54, ease.camera));
  const size = portrait ? 79 : 92;
  return <div style={{ minWidth: 0, minHeight: 0, perspective: 1550, transformStyle: 'preserve-3d' }}>
    <section data-score-side={side} style={{ height: '100%', display: 'flex', flexDirection: 'column', position: 'relative',
      border: `1px solid ${border}`, borderRadius: 10,
      background: `linear-gradient(125deg,${style.colors.cardBg},${paper} 59%,color-mix(in srgb,${paper} 84%,${muted}))`,
      boxShadow: `inset 0 2px 0 #fff8,0 5px 0 color-mix(in srgb,${paper} 40%,#66716f),0 ${champion ? 23 : 16}px 39px #19201f40`,
      filter: champion ? 'none' : `brightness(${1 - .24 * focus}) blur(${.42 * focus}px)`,
      transform: `translateZ(${(champion ? 39 : -78) * focus}px) rotateY(${sign * (8 + (champion ? -5 : 5) * focus)}deg) rotateX(${5 - 4 * focus}deg)`,
    }}>
      <div style={{ flex: 1, position: 'relative', minHeight: 0, margin: '7px 7px 0', borderRadius: '5px 5px 1px 1px',
        overflow: 'hidden', border: '1px solid #888d86', background: '#b5b7b0' }}>
        <VaultImage src={side === 'left' ? assets.compare : assets.hero} alt={name}
          style={{ objectPosition: portrait ? '50% 53%' : '50% 51%', transform: `scale(${1.08 - .05 * focus})` }} />
        <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(124deg,#ffffff25,transparent 37%,transparent 76%,#ffffff31)',
          boxShadow: 'inset 0 1px 14px #0003' }} />
        <div style={{ position: 'absolute', left: 16, top: 13, background: '#1e282ac9', color: '#f6f6ed', padding: '2px 9px',
          font: `560 23px ${mono}`, letterSpacing: 1.5 }}>{side === 'left' ? 'A / 01' : 'B / 02'}</div>
        {champion && <div style={{ position: 'absolute', top: 14, right: 19, width: size, height: size, borderRadius: '50%',
          background: 'conic-gradient(from -32deg,#c1aa71,#fcf1ca,#68604b,#d9cb9d,#938564,#fff3cd,#a48d63)',
          padding: 4, boxShadow: '0 4px 8px #181b1a79,inset 0 0 0 1px #776742', opacity: stamp,
          transform: `translateY(${(stamp - 1) * 95 - rebound * 6}px) rotate(${(1 - stamp) * 18 + 7}deg) scale(${1.2 - .2 * stamp + .035 * rebound})` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column',
            width: '100%', height: '100%', borderRadius: '50%', border: '1px solid #f0dfaa', color: '#fff0c9',
            background: `radial-gradient(at 35% 15%,color-mix(in srgb,${accent} 28%,#596153),#29322c 86%)` }}>
            <Check size={portrait ? 20 : 23} strokeWidth={2.3} /><b style={{ fontSize: portrait ? 22 : 26, lineHeight: 1 }}>推荐</b>
          </div>
        </div>}
      </div>
      <div style={{ flexShrink: 0, padding: portrait ? '10px 21px 15px' : '14px 26px 20px' }}>
        <div style={{ fontFamily: display, fontWeight: 830, fontSize: editorialLine(name, nameWidth, portrait ? 66 : 62, display, 830),
          lineHeight: 1.18, letterSpacing: '-.036em', whiteSpace: 'nowrap', color: ink }}>{name}</div>
        <div style={{ display: 'grid', alignItems: 'center', gridTemplateColumns: 'minmax(0,40fr) minmax(0,60fr)', gap: 21, marginTop: portrait ? 5 : 9 }}>
          <div style={{ color: muted, minWidth: 0 }}>
            <div style={{ fontSize: portrait ? 21 : 24, lineHeight: 1.15 }}>{label}</div>
            <div style={{ marginTop: 3, display: 'flex', alignItems: 'baseline', gap: 10, color: ink }}>
              <b style={{ fontFamily: mono, fontStyle: 'italic', fontSize: portrait ? 81 : 104, lineHeight: .94, fontWeight: 820,
                fontVariantNumeric: 'tabular-nums', letterSpacing: '-.105em', paddingRight: 3 }}>{count}</b>
              <span style={{ fontSize: 27 }}>{unit}</span>
            </div>
          </div>
          <div style={{ display: 'grid', gap: portrait ? 6 : 8 }}>
            {dimensions.map((row, i) => {
              const value = Math.max(0, Math.min(100, row[side]));
              const fill = value * seg(f, 7 + i * 4, 44 + i * 4, ease.travel);
              return <div key={i}>
                <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', alignItems: 'baseline', color: ink, fontSize: 24, lineHeight: 1.17 }}>
                  <span>{row.label}</span><b style={{ fontFamily: mono, color: muted }}>{value}</b>
                </div>
                <div style={{ marginTop: 3, height: 5, borderRadius: 1, background: dark ? '#ffffff1a' : '#202c3026',
                  boxShadow: 'inset 0 1px 2px #0003' }}>
                  <div style={{ width: `${fill}%`, height: '100%', borderRadius: 1,
                    background: `linear-gradient(to bottom,color-mix(in srgb,${tint} 45%,white),${tint} 52%,color-mix(in srgb,${tint} 65%,#384244))`,
                    boxShadow: `0 0 5px color-mix(in srgb,${tint} 40%,transparent)` }} />
                </div>
              </div>;
            })}
          </div>
        </div>
      </div>
    </section>
  </div>;
}

export function VersusSplitBattle({
  heading = defaultVersusSplitBattleProps.heading, leftName = defaultVersusSplitBattleProps.leftName,
  leftScore = defaultVersusSplitBattleProps.leftScore, rightName = defaultVersusSplitBattleProps.rightName,
  rightScore = defaultVersusSplitBattleProps.rightScore, verdict = defaultVersusSplitBattleProps.verdict,
  winner = defaultVersusSplitBattleProps.winner, dimensions = defaultVersusSplitBattleProps.dimensions,
  scoreLabel = defaultVersusSplitBattleProps.scoreLabel, scoreUnit = defaultVersusSplitBattleProps.scoreUnit,
  footerLabel = defaultVersusSplitBattleProps.footerLabel,
}: VersusSplitBattleProps) {
  const shot = useEditorialShot();
  const { f, portrait, pageWidth, ink, muted, display, style } = shot;
  const three = defaultVersusSplitBattleProps.dimensions.map((fallback, i) => dimensions[i] ?? fallback);
  const result = seg(f, 53, 69, ease.travel);
  const shared = { shot, dimensions: three, winner, label: scoreLabel, unit: scoreUnit };
  return <CinemaSheet id="versus-split-battle">
    <CinemaMasthead label="同场实测" index="VERSUS / AB" title={heading} />
    <div style={{ flex: 1, minHeight: 0, margin: portrait ? '12px 31px 25px' : '22px 42px 33px', display: 'grid',
      gridTemplateColumns: portrait ? 'minmax(0,1fr)' : 'minmax(0,1fr) 83px minmax(0,1fr)',
      gridTemplateRows: portrait ? 'minmax(0,1fr) 55px minmax(0,1fr)' : 'minmax(0,1fr)' }}>
      <ScorePanel {...shared} side="left" name={leftName} score={leftScore} />
      <OpticalRail winner={winner} shot={shot} />
      <ScorePanel {...shared} side="right" name={rightName} score={rightScore} />
    </div>
    <div style={{ borderTop: `1px solid ${muted}`, paddingTop: 11, paddingBottom: 4, flexShrink: 0, display: 'grid', alignItems: 'end',
      gridTemplateColumns: portrait ? 'minmax(0,1fr) 115px' : 'minmax(0,1fr) 185px', gap: 20 }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ color: muted, fontSize: portrait ? 23 : 25 }}>{footerLabel}</div>
        <b style={{ display: 'block', marginTop: 5, color: ink, fontWeight: 740, lineHeight: 1.18, fontFamily: display,
          fontSize: editorialLine(verdict, pageWidth - (portrait ? 143 : 212), 45, style.typography.displayFont, 740),
          clipPath: `inset(0 ${100 - result * 100}% 0 0)` }}>{verdict}</b>
      </div>
      <StillWave style={{ height: 32, alignSelf: 'end' }} />
    </div>
  </CinemaSheet>;
}
