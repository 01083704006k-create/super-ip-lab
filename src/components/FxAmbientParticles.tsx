import { AbsoluteFill } from 'remotion';
import { FilmAtmosphere, useCinema, VaultImage } from '../cinema/material';

export type ParticleMode = 'amber-dust' | 'cyber-pulse' | 'film-grain';

export interface FxAmbientParticlesProps {
  mode?: ParticleMode;
  intensity?: number;
  overlayOnly?: boolean;
}

export const defaultFxAmbientParticlesProps = { mode: 'amber-dust' as ParticleMode, intensity: 1, overlayOnly: false };

const stock = {
  'amber-dust': { name: '琥珀光尘', ink: '#FAC17E' },
  'cyber-pulse': { name: '电光脉冲', ink: '#7AE2FF' },
  'film-grain': { name: '胶片颗粒', ink: '#DDD7C8' },
};

// 透明层可作为任何录屏的同级节点，纹理采样随 Remotion 帧定位。
export function AmbientParticleOverlay({ mode = 'amber-dust', intensity = 1 }: Omit<FxAmbientParticlesProps, 'overlayOnly'>) {
  const { time } = useCinema();
  const strength = Math.max(0, Math.min(2, intensity));
  const breath = .5 + .5 * Math.sin(time * .95 - .6);
  const tint = stock[mode].ink;
  return <AbsoluteFill data-vsk-particles={mode} style={{ pointerEvents: 'none' }}>
    <AbsoluteFill style={{
      background: `radial-gradient(ellipse 76% 75% at ${34+5*Math.sin(time*.49)}% 34%, ${tint}, transparent 72%)`,
      opacity: (mode === 'film-grain' ? .045 : .12) * strength * (.65+.35*breath), mixBlendMode: 'screen',
    }} />
    <FilmAtmosphere mode={mode} intensity={strength} />
  </AbsoluteFill>;
}

export function FxAmbientParticles({
  mode = defaultFxAmbientParticlesProps.mode, intensity = 1, overlayOnly = false,
}: FxAmbientParticlesProps) {
  const { assets, dark, mono, display, time, portrait } = useCinema();
  const layer = <AmbientParticleOverlay mode={mode} intensity={intensity} />;
  if (overlayOnly) return layer;
  return <AbsoluteFill style={{ background: '#11161B', overflow: 'hidden' }}>
    <VaultImage src={assets.hero} style={{
      position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
      objectPosition: dark ? '50% 56%' : '54% 50%', transform: `scale(${1.025 + .018*Math.sin(time*.61)})`,
      filter: `saturate(${mode === 'film-grain' ? .28 : .82}) brightness(${dark ? .84 : .83})`,
    }} />
    <AbsoluteFill style={{ background: 'linear-gradient(0deg,#080B11A8, transparent 49%)' }} />
    {layer}
    <div style={{
      position: 'absolute', bottom: portrait ? 128 : 72, left: portrait ? 75 : 95, color: '#FFF8ED', borderLeft: `4px solid ${stock[mode].ink}`, paddingLeft: 25,
    }}>
      <div style={{ font: `600 18px ${mono}`, letterSpacing: 3.5 }}>AMBIENT / 35 MM</div>
      <strong style={{ display: 'block', marginTop: 9, font: `650 ${portrait ? 62 : 55}px ${display}`, letterSpacing: -1.5 }}>{stock[mode].name}</strong>
    </div>
  </AbsoluteFill>;
}
