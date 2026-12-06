import type { CSSProperties } from 'react';
import { AbsoluteFill } from 'remotion';
import { ease, mix, useCinema } from '../cinema/material';
import { clipRevealStyle, dampedStep } from '../motion/motionKit';

export interface ArchitectureLayer {
  title: string;
  detail: string;
}

export interface LayeredArchitectureStackProps {
  heading?: string;
  highlightedLayer?: number;
  layers?: ArchitectureLayer[];
}

export const defaultLayeredArchitectureStackProps = {
  heading: 'Agent 在哪一层？',
  highlightedLayer: 3,
  layers: [
    { title: '模型', detail: '理解与生成' },
    { title: '协议', detail: '交接上下文和工具' },
    { title: 'Agent', detail: '选择工具、推进任务' },
    { title: '工作流', detail: '把步骤串成结果' },
  ],
};

const etchPaths = [
  'M26 56h86l29 30h54 M26 74h76l31 32h54 M26 92h62l34 35h34',
  'M610 236h-90l-37-37h-62 M610 251h-100l-34-34h-49 M610 266H501l-33-33h-42',
  'M141 22v19l53 53h62 M158 22v16l42 42h29 M432 292v-35l-34-34h-24',
];
const chamfer = 'polygon(3% 0,97% 0,100% 6%,100% 94%,97% 100%,3% 100%,0 94%,0 6%)';

function Plate({ index, focused, z, dark, accent, secondary, mono }: {
  index: number; focused: boolean; z: number; dark: boolean; accent: string; secondary: string; mono: string;
}) {
  const metal = dark ? '#688098' : '#8C8984';
  const rim = focused ? accent : metal;
  const trace = focused ? accent : (dark ? '#8EABB8' : '#75716B');
  const top = focused
    ? `linear-gradient(127deg, color-mix(in srgb, ${accent} 65%, #EEF5F2) 0%, color-mix(in srgb, ${accent} 56%, ${dark ? '#1D3142' : '#DBC3A0'}) 45%, ${accent} 100%)`
    : dark ? 'linear-gradient(125deg,#B1C6CA 0%,#506577 20%,#263646 63%,#738391)' : 'linear-gradient(125deg,#FFFFFB 0%,#E4E1D9 35%,#BDB9AF 74%,#E9E5DC)';
  const wall: CSSProperties = {
    position: 'absolute', backfaceVisibility: 'visible', boxSizing: 'border-box',
    background: `linear-gradient(90deg, ${metal}, ${focused ? accent : '#404952'} 63%, ${rim})`,
    borderBottom: `2px solid color-mix(in srgb,${rim} 60%,#17212B)`,
  };

  return (
    <div style={{ position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `translateZ(${z}px)` }}>
      <div style={{ ...wall, width: '94%', height: 17, left: '3%', top: '100%', transformOrigin: 'top', transform: 'rotateX(-90deg)' }} />
      <div style={{ ...wall, height: '88%', width: 17, right: 0, top: '6%', transformOrigin: 'right', transform: 'rotateY(-90deg)' }} />
      <div style={{
        position: 'absolute', inset: '8px 0 -8px', transform: 'translateZ(-17px)', clipPath: chamfer,
        background: `linear-gradient(155deg, ${metal}, ${focused ? accent : '#55616B'} 58%, #222D33)`,
      }} />
      <div style={{
        position: 'absolute', inset: 0, clipPath: chamfer, background: top, transform: 'translateZ(0.3px)',
        maskImage: 'radial-gradient(ellipse 19px 16px at 50% 50%,transparent 46%,#000 70%)',
      }}>
        <svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 640 315" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0 }}>
          <path d="M20 3H620L637 20V295L620 312H20L3 295V20Z" fill="none" stroke={focused ? '#FFF4CE' : '#EEF0E6'} strokeWidth="3.5" />
          <path d="M25 13H615L626 25V291L614 302H25L14 290V25Z" fill="none" stroke={trace} opacity=".7" strokeWidth="1.5" />
          {etchPaths.map((d, i) => <path key={d} d={d} fill="none" stroke={i === 1 && focused ? secondary : trace} opacity=".8" strokeWidth="2.5" />)}
          {[28, 613].flatMap(x => [32, 284].map(y => <g key={`${x}-${y}`}>
            <circle cx={x} cy={y} r="5" fill={dark ? '#263541' : '#848481'} /><path d={`M${x-3} ${y}h6`} stroke="#DEE0DB" />
          </g>))}
          <g transform="translate(320 157)">
            <rect x="-56" y="-51" width="112" height="102" rx="11" fill="none" stroke={trace} strokeWidth="2.5" strokeDasharray="4 7" />
            <rect x="-36" y="-30" width="72" height="60" rx="8" fill={dark ? '#193340' : '#658185'} stroke={focused ? '#FFF5C8' : '#D4DFDA'} strokeWidth="3" />
            <circle r="14" fill={focused ? '#FFFFDE' : '#CFEBEB'} />
          </g>
          <g fill={focused ? '#22292B' : trace}>
            {Array.from({ length: 18 }, (_, i) => <rect key={i} x={56 + i * 6} y="263" width={i % 3 === 0 ? 3 : 1.4} height="20" />)}
          </g>
        </svg>
        <span style={{ position: 'absolute', top: '10%', right: '7%', font: `700 27px ${mono}`, letterSpacing: 2, color: focused ? '#13212A' : (dark ? '#ECF1EE' : '#53575A') }}>
          L{String(index + 1).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}

export function LayeredArchitectureStack({
  heading = defaultLayeredArchitectureStackProps.heading,
  highlightedLayer = defaultLayeredArchitectureStackProps.highlightedLayer,
  layers = defaultLayeredArchitectureStackProps.layers,
}: LayeredArchitectureStackProps) {
  const { style, width, height, time, portrait, paper, dark, accent, secondary, ink, muted, edge, mono, display } = useCinema();
  const shown = layers.slice(0, 4);
  const target = Math.max(0, Math.min(shown.length - 1, Math.round(highlightedLayer) - 1));
  const focus = shown[target];
  const spread = dampedStep(time + .08, { zeta: .82, omega: 4.6 });
  const step = mix(39, portrait ? 134 : 119, spread);
  const push = ease((time - .9) / 1.85);
  const boardW = portrait ? 605 : 640;
  const boardH = Math.round(boardW * .493);
  const x = width * (portrait ? .5 : .299);
  const y = height * (portrait ? .484 : .691);
  const lift = Math.max(0, shown.length - 1) * step + 47;
  const grid = dark ? '#97B3CE' : '#756853';
  const number = String(target + 1).padStart(2, '0');
  const meter = ease(time / 1.55);
  const tilt = 48 + Math.sin(time * .6) * 1.5;
  const cameraScale = mix(.86, 1.06, push);
  const cameraShift = (target - 1.5) * 12 * push;
  // 同一投影同时定位层板和透射光。贯穿陶瓷的区段以细虚线显示，端面保留真实遮挡。
  const axisY = (z: number) => {
    const angle = tilt * Math.PI / 180;
    return y + (cameraShift - z * Math.sin(angle)) * cameraScale * 1400 / (1400 - z * Math.cos(angle));
  };

  return (
    <AbsoluteFill style={{
      overflow: 'hidden', color: ink, background: `radial-gradient(ellipse at 30% 53%, color-mix(in srgb, ${accent} ${dark ? 14 : 7}%, ${paper}), ${paper} 63%)`,
    }}>
      <div style={{
        position: 'absolute', width: '185%', height: '145%', left: '-42%', top: '19%',
        transform: 'perspective(900px) rotateX(62deg) rotateZ(-20deg)', transformOrigin: '50% 50%',
        opacity: dark ? .16 : .145, backgroundSize: '70px 70px',
        backgroundImage: `linear-gradient(to right,${grid} 1px,transparent 1px),linear-gradient(to bottom,${grid} 1px,transparent 1px)`,
        maskImage: 'radial-gradient(ellipse,#000 12%,transparent 67%)',
      }} />
      <header style={{ position: 'absolute', top: portrait ? 104 : 66, left: portrait ? 74 : 98, right: 74 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, font: `700 22px ${mono}`, letterSpacing: 4, color: muted }}>
          <span style={{ width: 42, height: 3, background: accent }} /> ARCHITECTURE / {String(shown.length).padStart(2, '0')} LAYERS
        </div>
        <div style={{ ...clipRevealStyle(ease(time / .48)), marginTop: 15, fontFamily: display, fontSize: portrait ? 83 : 76, fontWeight: 850, lineHeight: 1.12, letterSpacing: -3.5 }}>{heading}</div>
      </header>

      <div style={{
        position: 'absolute', left: x - boardW / 2, top: y - boardH / 2, width: boardW, height: boardH,
        transformStyle: 'preserve-3d',
        transform: `perspective(1400px) scale(${cameraScale}) translateY(${cameraShift}px) rotateX(${tilt}deg) rotateZ(${-22 + Math.sin(time*.38)*2}deg)`,
      }}>
        <div style={{
          position: 'absolute', inset: '-8% -9%', transform: 'translate3d(0,38px,-42px)',
          background: `radial-gradient(ellipse, ${dark ? '#000' : '#685B46'} 16%, transparent 71%)`, opacity: .53, filter: 'blur(22px)',
        }} />
        {shown.map((_, i) => <div key={`shadow-${i}`} style={{
          position: 'absolute', inset: '0 3%', transform: `translate3d(1%,11%,${i * step - 30}px)`,
          borderRadius: '14%', background: dark ? '#070B10' : '#574D3E', filter: `blur(${11+i*4}px)`, opacity: .24 - i*.03,
        }} />)}
        {[0, 90].map(angle => <div key={angle} style={{
          position: 'absolute', left: boardW / 2 - 11, top: boardH / 2, width: 22, height: lift,
          transformOrigin: '50% 0', transform: `rotateZ(${angle}deg) rotateX(90deg)`,
          background: `linear-gradient(90deg,transparent,${accent} 35%,#F9FFE7 50%,${accent} 62%,transparent)`,
          opacity: .8, boxShadow: `0 0 30px ${accent}`,
        }} />)}
        {shown.map((_, i) => <Plate key={i} index={i} focused={i === target} z={i * step + Math.sin(time*2 + i*.32)*2.4} dark={dark} accent={accent} secondary={secondary} mono={mono} />)}
        {Array.from({ length: 16 }, (_, i) => {
          const progress = (time * (i % 2 ? .46 : -.29) + i / 16 + 100) % 1;
          const radius = i % 3 === 0 ? 18 : 9;
          return <div key={i} style={{
            position: 'absolute', width: radius, height: radius, borderRadius: '50%', left: boardW / 2 - radius / 2 + Math.sin(i*2)*9,
            top: boardH / 2 - radius / 2 + Math.cos(i*3)*7, transform: `translateZ(${4 + lift*progress}px)`,
            background: '#FFFADC', boxShadow: `0 0 10px 4px ${accent},0 0 22px ${secondary}`,
          }} />;
        })}
      </div>

      {shown.length > 0 && <svg width={width} height={height} aria-hidden="true" style={{position:'absolute',inset:0,pointerEvents:'none'}}>
        <line x1={x} x2={x} y1={axisY(lift)} y2={axisY(-8)} stroke={accent} opacity={dark ? .6 : .42} strokeWidth="14" style={{filter:'blur(8px)'}} />
        <line x1={x} x2={x} y1={axisY(lift)} y2={axisY(-8)} stroke={accent} opacity=".8" strokeWidth="2.5" strokeDasharray="10 8" strokeDashoffset={-time*33} />
        {shown.map((_,i)=>{
          const cy = axisY(i*step + Math.sin(time*2+i*.32)*2.4);
          return <g key={i}><ellipse cx={x} cy={cy} rx="17" ry="6" fill={dark ? '#122230' : '#786B5D'} stroke={accent} strokeWidth="2.8" />
            <ellipse cx={x} cy={cy} rx="8" ry="3" fill="#FFFBD4" /></g>;
        })}
        {[0,1,2,3,4].map(i=>{
          const v = (10+i*.21+(i%2 ? -.47 : .38)*time)%1;
          const cy = axisY(lift*v);
          return <g key={i} opacity={.64+.36*Math.sin(v*Math.PI)}><ellipse cx={x} cy={cy} rx="6" ry="11" fill={accent} style={{filter:'blur(3px)'}} />
            <ellipse cx={x} cy={cy} rx="2.6" ry="6" fill="#FFF8D6" /></g>;
        })}
      </svg>}

      {focus && <aside style={{
        position: 'absolute', left: portrait ? 78 : width*.58, top: portrait ? height*.665 : height*.27,
        width: portrait ? width-156 : width*.337, boxSizing: 'border-box', borderTop: `2px solid ${ink}`,
        transform: `translateY(${(1-ease(time/.82))*32}px)`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 19, color: muted, font: `600 20px ${mono}`, letterSpacing: 3 }}>
          <span>SELECTED LAYER</span><span>{number} / {String(shown.length).padStart(2,'0')}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: 22, marginTop: portrait ? 22 : 30 }}>
          <strong data-vsk-focus-layer="true" style={{ color: accent, font: `700 ${portrait ? 84 : 96}px ${mono}`, letterSpacing: -7 }}>L{target+1}</strong>
          <strong style={{ font: `850 ${portrait ? 64 : 67}px ${display}`, letterSpacing: -2, lineHeight: 1 }}>{focus.title}</strong>
        </div>
        <div style={{ fontFamily: style.typography.bodyFont, fontSize: portrait ? 40 : 42, marginTop: 7, lineHeight: 1.3, overflowWrap: 'anywhere' }}>{focus.detail}</div>
        <div style={{ display: 'flex', gap: 7, marginTop: portrait ? 28 : 43 }}>
          {shown.map((layer, i) => <div key={i} style={{ flex: 1, minWidth: 0, borderTop: `${i === target ? 5 : 2}px solid ${i===target ? accent : edge}`, paddingTop: 13, color: i===target ? ink : muted }}>
            <span style={{ font: `600 16px ${mono}` }}>{String(i+1).padStart(2,'0')}</span>
            <div style={{ marginTop: 7, fontSize: portrait ? 25 : 23 }}>{layer.title}</div>
          </div>)}
        </div>
      </aside>}
      <div style={{ position: 'absolute', bottom: portrait ? 66 : 51, left: portrait ? 74 : 98, right: portrait ? 74 : 98, display: 'flex', alignItems: 'center', gap: 15, color: muted, font: `500 18px ${mono}`, letterSpacing: 2 }}>
        <span>Z-AXIS</span><div style={{ height: 1, width: 108, background: edge }} /><span>{Math.round(step*meter)} px</span>
      </div>
    </AbsoluteFill>
  );
}
