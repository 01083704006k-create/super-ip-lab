import { useId, type CSSProperties, type ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import { ease, mix, useCinema, VaultImage } from '../cinema/material';

export type TransitionMode = 'whip-pan' | 'slash-wipe' | 'flip-3d' | 'light-leak';

export interface TransitionLayersProps {
  from: ReactNode;
  to: ReactNode;
  progress: number;
  mode: TransitionMode;
}

export function TransitionLayers({ from, to, progress, mode }: TransitionLayersProps) {
  const filter = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const u = Math.min(1, Math.max(0, progress));
  const p = ease(u);
  const energy = Math.sin(Math.PI * p);
  let before: CSSProperties = {};
  let after: CSSProperties = {};
  let light: CSSProperties | undefined;

  if (mode === 'whip-pan') {
    const smear = `url(#whip-${filter})`;
    before = { transform: `translateX(${-100*p}%) scale(${1+energy*.11}) skewX(${-energy*4}deg)`, filter: smear };
    after = { transform: `translateX(${100*(1-p)}%) scale(${1+energy*.11}) skewX(${-energy*4}deg)`, filter: smear };
    light = { background: 'linear-gradient(105deg, transparent 40%,#CCF0FB70 50%,transparent 60%)', opacity: energy*.4, transform: `translateX(${mix(55,-55,p)}%)` };
  } else if (mode === 'slash-wipe') {
    const x = mix(-25, 127, p);
    before = { transform: `scale(${1+energy*.022})` };
    after = { clipPath: `polygon(0 0, ${x+21}% 0, ${x-20}% 100%, 0 100%)`, transform: `scale(${1+(1-p)*.04})` };
    light = { clipPath: `polygon(${x+18}% 0, ${x+21.4}% 0, ${x-19.6}% 100%, ${x-23}% 100%)`, background: 'linear-gradient(100deg,#C18653,#FFF9D6 50%,#98DAFF)', opacity: energy };
  } else if (mode === 'flip-3d') {
    const angle = p * 180;
    before = { transform: `perspective(2200px) translateZ(${-energy*180}px) rotateY(${-angle}deg)`, backfaceVisibility: 'hidden', filter: `brightness(${1 - energy*.44})` };
    after = { transform: `perspective(2200px) translateZ(${-energy*180}px) rotateY(${180-angle}deg)`, backfaceVisibility: 'hidden', filter: `brightness(${1 - energy*.25})` };
    light = { inset: '0 auto 0 50%', width: 2, background: '#D8E2E4', boxShadow: '0 0 26px #9DC5DF', opacity: Math.pow(energy, 28) };
  } else {
    before = { transform: `scale(${1+p*.025})` };
    after = { opacity: ease((p-.24)/.61), transform: `scale(${1.023-.023*p})` };
    const x = mix(-25,112,p);
    light = {
      background: `radial-gradient(ellipse 48% 108% at ${x}% 74%, #FFF9D8 3%,#FFD294 22%,#E9781F 46%,#C94516A8 62%,transparent 83%),radial-gradient(ellipse 42% 70% at ${100-x}% -12%,#FFDCC4,transparent 75%)`,
      mixBlendMode: 'screen', opacity: energy,
    };
  }
  // 整片嵌套时两个端点只挂载当前镜头，防止不可见的序列干扰媒体加载。
  if (u <= 0 || u >= 1) return <AbsoluteFill>{u <= 0 ? from : to}</AbsoluteFill>;
  return (
    <AbsoluteFill data-vsk-transition={mode} style={{ overflow: 'hidden', isolation: 'isolate', background: '#10151C' }}>
      {mode === 'whip-pan' && <svg width="0" height="0" aria-hidden="true" style={{ position: 'absolute' }}>
        <defs><filter id={`whip-${filter}`} x="-25%" width="150%" y="-5%" height="110%"><feGaussianBlur stdDeviation={`${energy * 21} ${energy * 1.4}`} /></filter></defs>
      </svg>}
      <AbsoluteFill style={before}>{from}</AbsoluteFill>
      <AbsoluteFill style={after}>{to}</AbsoluteFill>
      {light && <AbsoluteFill style={{ pointerEvents: 'none', ...light }} />}
    </AbsoluteFill>
  );
}

export interface FxCinematicTransitionsProps {
  mode?: TransitionMode;
  fromImage?: string;
  toImage?: string;
}

export const defaultFxCinematicTransitionsProps = {
  mode: 'slash-wipe' as TransitionMode,
  fromImage: '',
  toImage: '',
};

function ContactPrint({ src, take, time }: { src: string; take: string; time: number }) {
  const { portrait, mono, accent } = useCinema();
  return <AbsoluteFill style={{ background: '#13171D', overflow: 'hidden' }}>
    <VaultImage src={src} alt={`转场样片 ${take}`} style={{
      position: 'absolute', inset: 0, height: '100%', width: '100%', objectFit: 'cover',
      transform: `scale(${1.035 + Math.sin(time*.44 + (take==='A' ? 0 : 1))*.022})`,
    }} />
    <AbsoluteFill style={{ background: 'linear-gradient(to top,rgba(7,9,14,.62), transparent 35%)' }} />
    <div style={{
      position: 'absolute', bottom: portrait ? 94 : 64, left: portrait ? 67 : 93, color: '#FFFCF3', display: 'flex', alignItems: 'center', gap: 18,
      font: `600 ${portrait ? 27 : 22}px ${mono}`, letterSpacing: 4,
    }}><i style={{ width: 36, height: 3, background: accent }} /> SHOT {take}</div>
  </AbsoluteFill>;
}

export function FxCinematicTransitions({
  mode = defaultFxCinematicTransitionsProps.mode, fromImage = '', toImage = '',
}: FxCinematicTransitionsProps) {
  const { assets, dark, time } = useCinema();
  const first = fromImage || assets.hero;
  const secondChoice = dark ? 'assets/vault/cinema-grading-suite.jpg' : 'assets/vault/cinema-warm-afternoon.jpg';
  const alternate = dark ? 'assets/vault/cinema-neon-rain.jpg' : 'assets/vault/cinema-vault-corridor.jpg';
  const second = toImage || (first === secondChoice ? alternate : secondChoice);
  return <TransitionLayers mode={mode} progress={(time-.52)/1.72}
    from={<ContactPrint src={first} take="A" time={time} />}
    to={<ContactPrint src={second} take="B" time={time} />} />;
}
