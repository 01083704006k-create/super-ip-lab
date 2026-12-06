import { AbsoluteFill, OffthreadVideo } from 'remotion';
import { ease, FilmAtmosphere, mix, useCinema, VaultImage, WaveRail } from '../cinema/material';
import { fitLine, specularFill } from './cinemaLettering';

export interface ParallaxWallHeroProps {
  title?: string;
  subtitle?: string;
  metricLabel?: string;
  metricValue?: number;
  videoSrc?: string;
}

export const defaultParallaxWallHeroProps = {
  title: '一镜成片',
  subtitle: '从一句指令，到一条完整的影像。',
  metricLabel: '已装载镜头',
  metricValue: 6,
  videoSrc: '',
};

const negatives = [
  ['cinema-neon-rain', 'NEON'],
  ['cinema-aerial-metropolis', 'METROPOLIS'],
  ['cinema-glacier-mirror-red', 'GLACIER'],
  ['cinema-warm-afternoon', 'AFTERNOON'],
  ['cinema-desert-monolith', 'DESERT'],
  ['cinema-skybridge-horizon', 'HORIZON'],
] as const;

// 每轨以世界坐标选片，窗口只挂载实际可能入镜的底片；逐帧跳转也保持同一卷序。
function FilmWall() {
  const { width, height, time, portrait, dark, accent, mono, style } = useCinema();
  const neon = style.id === 'neon-wall-pro';
  return (
    <AbsoluteFill aria-hidden style={{
      overflow: 'hidden', filter: `blur(${mix(.4, 12, ease((time - .48) / 2.85))}px)`,
      opacity: style.id === 'lange-warm-paper' ? .29 : style.id === 'spatial-canvas' ? .39 : 1,
    }}>
      {[-11, -11.8, -12.7, -13.6, -14.5].map((angle, lane) => {
        const slideWidth = width * (portrait ? .59 : .225) * (1 + lane * .035);
        const slideHeight = height * (portrait ? .269 : .277);
        const pitch = slideWidth + (portrait ? 17 : 22);
        const travel = pitch * (.23 * lane + (lane % 2 ? -1 : 1) * time * (.20 + lane * .026));
        const central = Math.floor(-travel / pitch);
        const overscan = Math.ceil((width * .54 + slideHeight * .3) / pitch) + 1;
        return (
          <div key={lane} style={{
            position: 'absolute', left: width / 2, top: height * (-.09 + lane * .293),
            transform: `rotate(${angle}deg)`, transformOrigin: '0 0',
          }}>
            {Array.from({ length: overscan * 2 + 1 }, (_, slot) => {
              const slide = central + slot - overscan;
              const n = ((slide + lane * 3) % negatives.length + negatives.length) % negatives.length;
              const [file, name] = negatives[n];
              return (
                <div key={slide} style={{
                  position: 'absolute', left: slide * pitch + travel, top: -slideHeight / 2,
                  width: slideWidth, height: slideHeight, overflow: 'hidden', borderRadius: 6,
                  background: '#151719', boxShadow: neon ? `0 -4px ${lane % 2 ? '#8B5CF6' : accent}, 0 0 26px #b9549466` : '0 10px 28px #090b1655',
                  border: `1px solid ${dark ? '#ceebff42' : '#60584e50'}`,
                }}>
                  <VaultImage src={`assets/vault/${file}.jpg`} style={{
                    width: '100%', height: '100%', objectFit: 'cover',
                    objectPosition: n === 1 ? 'center 62%' : 'center',
                    filter: style.id === 'editorial-brutal' ? 'grayscale(1) contrast(1.23)'
                      : `saturate(${neon ? 1.35 : dark ? .74 : .90}) brightness(${dark && n !== 1 && n !== 4 ? .77 : 1})`,
                  }} />
                  {((n + lane) % 3 === 0) && <div style={{
                    position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', padding: '5%',
                    color: '#fff', background: 'linear-gradient(transparent 48%, #0b0c12c9)',
                    font: `700 ${portrait ? 24 : 19}px ${mono}`, letterSpacing: 3,
                  }}><span style={{ width: 7, height: '1em', background: accent, marginRight: 14 }} />{name}</div>}
                </div>
              );
            })}
          </div>
        );
      })}
    </AbsoluteFill>
  );
}

function SurveyGrid() {
  const { width, height, time, portrait, accent, secondary } = useCinema();
  const x = (v: number) => width * v;
  const y = (v: number) => height * v;
  const pins = portrait
    ? [[.075, .12], [.075, .438], [.53, .438], [.53, .477], [.92, .477]]
    : [[.34, .736], [.452, .736], [.452, .641], [.56, .641], [.56, .187], [.926, .187]];
  const route = pins.map(([u, v], i) => `${i ? 'L' : 'M'}${x(u)} ${y(v)}`).join(' ');
  return <AbsoluteFill aria-hidden style={{
    backgroundImage: `linear-gradient(90deg,color-mix(in srgb,${secondary} 30%,transparent) 1.6px,transparent 1.6px),linear-gradient(color-mix(in srgb,${secondary} 30%,transparent) 1.6px,transparent 1.6px)`,
    backgroundSize: '78px 78px',
  }}>
    <svg viewBox={`0 0 ${width} ${height}`} width="100%" height="100%" fill="none">
      <path d={route} stroke={secondary} strokeWidth="3" />
      <path d={route} stroke={accent} strokeWidth="5" pathLength="1" strokeDasharray=".08 .92" strokeDashoffset={-time * .22} />
      {pins.map(([u, v], i) => <g key={i} transform={`translate(${x(u)} ${y(v)})`}>
        <path d="M-16 0h32M0-16v32" stroke={secondary} strokeWidth="1.6" />
        <circle r={i ? 6 : 10} fill={accent} />
      </g>)}
    </svg>
  </AbsoluteFill>;
}

function LiveMonitorReel({ videoSrc, editorial, warm, neon, spatial }: {
  videoSrc?: string; editorial: boolean; warm: boolean; neon: boolean; spatial: boolean;
}) {
  const { frame, fps, time, accent, secondary, mono, assets } = useCinema();
  const totalSeconds = 84 / fps;
  const playProgress = Math.min(1, Math.max(0, time / totalSeconds));
  const heroSrc = spatial ? assets.compare : neon ? assets.detail : assets.hero;
  const sec = Math.floor(time);
  const ff = frame % fps;
  const tc = `00:00:${String(sec).padStart(2, '0')}:${String(ff).padStart(2, '0')}`;
  const recPulse = 0.45 + 0.55 * Math.abs(Math.sin(time * 4.4));
  // 连续一镜到底相机推拉 + 微妙 3D 环绕俯仰，零切图跳变
  const camScale = mix(1.22, 1.05, ease(playProgress));
  const camPanX = mix(-4.2, 3.8, ease(playProgress)) + Math.sin(time * 1.1) * 0.9;
  const camPanY = mix(2.4, -2.1, ease(playProgress)) + Math.cos(time * 0.9) * 0.6;
  const camRotY = mix(-7, 6, ease(playProgress));
  const camRotX = mix(4, -2.5, ease(playProgress));
  const orbitDeg = time * 52;
  const scanX = ((time * 38) % 140) - 20;
  const reticleX = 51 + Math.sin(time * 1.45) * 7.5;
  const reticleY = 51 + Math.cos(time * 1.15) * 4.5;
  const imgFilter = editorial ? 'grayscale(1) contrast(1.34)' : undefined;

  // 连续游动的实时关键帧贝塞尔光轨
  const liveCurve = Array.from({ length: 28 }, (_, i) => {
    const u = i / 27;
    const y = 18 + Math.sin(u * 6.4 - time * 4.2) * 8 + Math.cos(u * 3.1 + time * 2.1) * 4;
    return `${(u * 160).toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#0B1014', perspective: 1100 }}>
      {videoSrc ? (
        <OffthreadVideo src={videoSrc} muted style={{ width: '100%', height: '100%', objectFit: 'cover', filter: imgFilter }} />
      ) : (
        <>
          {/* 1. 单一场景连续 3D 推拉漫游底片（无切图） */}
          <div style={{
            position: 'absolute', inset: '-6%',
            transform: `rotateY(${camRotY}deg) rotateX(${camRotX}deg) scale(${camScale}) translate(${camPanX}%, ${camPanY}%)`,
            transformOrigin: '50% 52%',
          }}>
            <VaultImage src={heroSrc} style={{
              width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 54%',
              filter: imgFilter,
            }} />
          </div>

          {/* 2. 连续 3D 倾斜光学轨道环 + 绕行发光粒子 */}
          <div aria-hidden style={{
            position: 'absolute', left: '50%', top: '53%', width: '78%', aspectRatio: '1',
            transform: 'translate(-50%, -50%) rotateX(68deg) rotateZ(-14deg)',
            transformStyle: 'preserve-3d', pointerEvents: 'none', opacity: warm ? 0.38 : 0.78,
          }}>
            <div style={{
              position: 'absolute', inset: 0, borderRadius: '50%',
              border: `1.5px solid color-mix(in srgb, ${accent} 65%, #ffffff)`,
              boxShadow: `0 0 18px color-mix(in srgb, ${accent} 45%, transparent)`,
              transform: `rotate(${orbitDeg}deg)`,
            }}>
              <i style={{
                position: 'absolute', top: -6, left: '50%', transform: 'translateX(-50%)',
                width: 12, height: 12, borderRadius: '50%', background: '#FFFFFF',
                boxShadow: `0 0 14px 4px ${accent}`,
              }} />
              <i style={{
                position: 'absolute', bottom: -4, left: '50%', transform: 'translateX(-50%)',
                width: 8, height: 8, borderRadius: '50%', background: secondary,
                boxShadow: `0 0 12px 3px ${secondary}`,
              }} />
            </div>
            <div style={{
              position: 'absolute', inset: '14%', borderRadius: '50%',
              border: `1px dashed color-mix(in srgb, ${secondary} 58%, #ffffff)`,
              transform: `rotate(${-orbitDeg * 0.65}deg)`,
            }} />
          </div>

          {/* 3. 连续柔光扫描带（像真实摄影棚移动顶灯） */}
          <div aria-hidden style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: `linear-gradient(108deg, transparent ${scanX - 18}%, color-mix(in srgb, ${accent} 22%, rgba(255,255,255,0.45)) ${scanX}%, transparent ${scanX + 18}%)`,
            mixBlendMode: 'screen', opacity: warm ? 0.35 : 0.55,
          }} />
        </>
      )}

      {!warm && (
        <>
          <div style={{
            position: 'absolute', inset: 0, pointerEvents: 'none', boxShadow: 'inset 0 0 42px #0003',
            background: neon
              ? 'linear-gradient(123deg,#8b5cf649,transparent 48%,#fc655462)'
              : 'linear-gradient(180deg,#05090d75 0%,transparent 24%,transparent 68%,#05080bb0 100%)',
          }} />

          {/* Top Continuous Live Monitor HUD + Smooth Scrub Timeline */}
          <div style={{
            position: 'absolute', top: 18, left: 18, right: 18,
            padding: '10px 14px', borderRadius: 10,
            background: 'rgba(8, 12, 16, 0.54)', backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.16)',
            display: 'flex', flexDirection: 'column', gap: 8, color: '#FFFFFF',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              fontFamily: mono, fontSize: 16, letterSpacing: 1.6, fontWeight: 650,
            }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
                <i style={{
                  width: 9, height: 9, borderRadius: '50%', background: '#F43F5E',
                  boxShadow: '0 0 12px #F43F5E', opacity: recPulse,
                }} />
                <span>{videoSrc ? 'LIVE VIDEO' : 'TAKE 01 · ONE-TAKE'}</span>
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, fontVariantNumeric: 'tabular-nums' }}>
                <span style={{ display: 'inline-flex', alignItems: 'flex-end', gap: 2.5, height: 13 }}>
                  {[0, 1, 2, 3, 4, 5].map((bar) => {
                    const lvl = 0.25 + 0.75 * Math.abs(Math.sin(time * (5.2 + bar * 0.9) + bar * 1.1));
                    return <i key={bar} style={{
                      width: 3, height: `${Math.round(lvl * 100)}%`, borderRadius: 1.5,
                      background: bar > 4 ? secondary : accent,
                    }} />;
                  })}
                </span>
                <span style={{ opacity: 0.92 }}>{tc}</span>
              </span>
            </div>
            <div style={{ position: 'relative', height: 4, borderRadius: 2, background: 'rgba(255,255,255,0.22)', overflow: 'hidden' }}>
              <div style={{ width: `${playProgress * 100}%`, height: '100%', background: accent, boxShadow: `0 0 10px ${accent}` }} />
            </div>
          </div>

          {/* Continuous Tracking Focus Reticle */}
          <div aria-hidden style={{
            position: 'absolute', left: `${reticleX}%`, top: `${reticleY}%`,
            width: 92, height: 70, transform: 'translate(-50%, -50%)', pointerEvents: 'none',
            opacity: 0.78,
          }}>
            <i style={{ position: 'absolute', top: 0, left: 0, width: 15, height: 15, borderTop: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` }} />
            <i style={{ position: 'absolute', top: 0, right: 0, width: 15, height: 15, borderTop: `2px solid ${accent}`, borderRight: `2px solid ${accent}` }} />
            <i style={{ position: 'absolute', bottom: 0, left: 0, width: 15, height: 15, borderBottom: `2px solid ${accent}`, borderLeft: `2px solid ${accent}` }} />
            <i style={{ position: 'absolute', bottom: 0, right: 0, width: 15, height: 15, borderBottom: `2px solid ${accent}`, borderRight: `2px solid ${accent}` }} />
            <i style={{ position: 'absolute', left: '50%', top: '50%', width: 6, height: 6, borderRadius: '50%', background: accent, transform: 'translate(-50%,-50%)' }} />
          </div>

          {/* Bottom-Right Live Motion Curve & Play Pill (unobstructed) */}
          <div style={{
            position: 'absolute', right: 18, bottom: 18,
            padding: '7px 12px', borderRadius: 9,
            background: 'rgba(8, 12, 16, 0.62)', backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.16)',
            display: 'inline-flex', alignItems: 'center', gap: 10,
            fontFamily: mono, fontSize: 13, letterSpacing: 1.2, color: '#F3F6F5',
          }}>
            <svg aria-hidden width="64" height="18" viewBox="0 0 160 36" style={{ overflow: 'visible' }}>
              <polyline points={liveCurve} fill="none" stroke={accent} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span>{videoSrc ? 'STREAM' : 'LIVE · 24P'}</span>
          </div>
        </>
      )}
    </div>
  );
}

export function ParallaxWallHero({
  title = defaultParallaxWallHeroProps.title, subtitle = defaultParallaxWallHeroProps.subtitle,
  metricLabel = defaultParallaxWallHeroProps.metricLabel, metricValue = defaultParallaxWallHeroProps.metricValue,
  videoSrc = defaultParallaxWallHeroProps.videoSrc,
}: ParallaxWallHeroProps) {
  const { width, height, time, portrait, dark, ink, paper, muted, accent, secondary, mono, display, style } = useCinema();
  const entry = ease(time / .77);
  const readout = ease((time - .12) / 2.05);
  const value = Math.round(metricValue * readout);
  const neon = style.id === 'neon-wall-pro';
  const warm = style.id === 'lange-warm-paper';
  const spatial = style.id === 'spatial-canvas';
  const editorial = style.id === 'editorial-brutal';
  const margin = width * (portrait ? .074 : .061);
  const lensWidth = width * (warm ? (portrait ? 1.16 : .53) : spatial ? (portrait ? .83 : .41) : (portrait ? .79 : .36));
  const lensHeight = spatial ? lensWidth * .56 : height * (portrait ? .37 : .69);
  const textWidth = width * (portrait ? .87 : .54);
  const photoY = height * (spatial ? (portrait ? .14 : .235) : (portrait ? .057 : .123));
  const textY = height * (portrait ? .505 : .345);
  const titleSize = fitLine(title, textWidth, portrait ? 213 : 239);
  const glass = style.glassOverlay ?? (dark ? 'rgba(15,24,35,.84)' : 'rgba(249,246,238,.88)');
  const titleInk = editorial ? paper : ink;
  const label = { fontFamily: mono, fontSize: portrait ? 25 : 22, letterSpacing: 3, fontWeight: 600 };
  const graph = Array.from({ length: 30 }, (_, i) => {
    const wave = Math.sin(i * .65 + time * 1.4) * 4 + Math.cos(i * .29 + time) * 3;
    return `${i * 6},${48 - i * .94 + wave}`;
  }).join(' ');
  return (
    <AbsoluteFill data-cinema-wall style={{ backgroundColor: paper, overflow: 'hidden', color: ink, fontFamily: display }}>
      <FilmWall />
      <AbsoluteFill style={{ background: portrait
        ? `linear-gradient(0deg,${paper} 0%,color-mix(in srgb,${paper} 85%, transparent) 33%,transparent 81%)`
        : `linear-gradient(90deg,${paper} 1%,color-mix(in srgb,${paper} 93%, transparent) 26%,color-mix(in srgb,${paper} 69%, transparent) 47%,transparent 83%)`,
      }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 62% 40%, transparent 29%, color-mix(in srgb,${paper} 76%, transparent) 100%)` }} />
      {style.vignetteCss && <AbsoluteFill style={{ background: style.vignetteCss, opacity: .48 }} />}
      {neon && <AbsoluteFill style={{
        background: `radial-gradient(ellipse at ${22 + 6 * Math.sin(time)}% 99%,#d133535e,transparent 64%),linear-gradient(166deg,transparent 28%,#7521c963 43%,transparent 56%,#fc655444 73%,transparent 90%)`,
        mixBlendMode: 'screen',
      }} />}
      {spatial && <SurveyGrid />}
      {editorial && <AbsoluteFill style={{ background: portrait
        ? `linear-gradient(0deg,${ink} 51.2%,${accent} 51.2% 51.6%,transparent 51.6%)`
        : `linear-gradient(90deg,${ink} 54.8%,${accent} 54.8% 55.25%,transparent 55.25%)` }} />}

      <div style={{
        position: 'absolute', left: width * (warm ? (portrait ? -.08 : .455) : spatial ? (portrait ? .09 : .553) : (portrait ? .13 : .585)),
        top: photoY, width: lensWidth, height: lensHeight, overflow: 'hidden',
        transform: `perspective(1900px) rotateY(${spatial || editorial ? 0 : mix(-12, -5, entry)}deg) rotateZ(${(neon ? -8 : spatial || editorial || warm ? 0 : mix(5, 2.3, entry)) + Math.sin(time * .63) * .75}deg) translateY(${Math.cos(time) * 7}px)`,
        boxShadow: spatial || warm ? 'none' : editorial ? `14px 14px ${accent}` : `0 35px 90px ${dark ? '#000a' : '#30281c45'}`,
        backgroundColor: paper, border: warm ? undefined : `${editorial ? 5 : 2}px solid ${spatial ? secondary : editorial ? ink : neon ? accent : 'color-mix(in srgb,' + ink + ' 28%,transparent)'}`,
        maskImage: warm ? 'radial-gradient(ellipse 58% 58% at 51% 52%,#000 40%,#000f 55%,transparent 89%)' : undefined,
      }}>
        <LiveMonitorReel videoSrc={videoSrc} editorial={editorial} warm={warm} neon={neon} spatial={spatial} />
      </div>

      <div style={{ position: 'absolute', left: margin, top: textY, width: textWidth }}>
        <div style={{ ...label, display: 'flex', alignItems: 'center', gap: 20, color: dark ? accent : titleInk }}>
          <span style={{ display: 'inline-block', width: 62, height: 4, background: accent }} />
          MOTION &nbsp;/&nbsp; ATLAS
        </div>
        <div style={{
          margin: `${portrait ? 38 : 25}px 0 22px`, padding: '0 .06em .08em 0',
          fontSize: titleSize, lineHeight: 1.08, fontFamily: editorial ? "'SimSun', 'Songti SC', serif" : display, fontWeight: 950,
          whiteSpace: 'nowrap', letterSpacing: '-.065em', transformOrigin: '0 70%',
          transform: `translateY(${(1 - entry) * 22}px) scale(${mix(.94, 1, entry)}) skewX(${neon ? -10 : 0}deg)`,
          ...specularFill(time, neon ? '#ff785e' : dark ? '#c3d2de' : titleInk, neon ? '#ffe0ab' : dark || editorial ? '#ffffff' : accent),
        }}>{title}</div>
        <div style={{ maxWidth: textWidth * .93, fontSize: portrait ? 43 : 44, fontWeight: 600, lineHeight: 1.45, color: editorial ? paper : dark ? ink : muted }}>
          {subtitle}
        </div>
        {warm && <WaveRail color="#B57541" style={{ width: '68%', height: portrait ? 53 : 44, marginTop: 26 }} />}
      </div>

      <div style={{
        position: 'absolute', left: width * (portrait ? .095 : .535), top: height * (portrait ? .762 : .687),
        width: portrait ? 610 : 480, overflow: 'hidden', padding: '23px 32px 21px',
        transform: `translateY(${(1 - entry) * 62 + 4 * Math.sin(time * 1.8)}px)`,
        borderRadius: editorial ? 0 : spatial ? 4 : 18, backdropFilter: 'blur(22px)', background: `linear-gradient(122deg,color-mix(in srgb,${secondary} 15%, ${glass}),${glass} 48%,color-mix(in srgb,${accent} 13%, ${glass}))`,
        border: `1.5px solid color-mix(in srgb,${ink} 38%, transparent)`,
        borderTopColor: neon || editorial ? accent : dark ? '#d7edffab' : '#ffffff', boxShadow: editorial ? `8px 8px ${accent}` : 'inset 0 2px 1px #ffffff45, 0 16px 48px #0004',
      }}>
        <div style={{ ...label, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: portrait ? 26 : 22 }}>
          <span>{metricLabel}</span><span style={{ color: dark ? accent : muted }}>INDEX</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
          <b style={{ fontFamily: mono, lineHeight: 1.05, fontSize: portrait ? 91 : 78, letterSpacing: -6, fontVariantNumeric: 'tabular-nums' }}>
            {String(value).padStart(2, '0')}
          </b>
          <svg aria-hidden width={portrait ? 248 : 200} height="60" viewBox="0 0 184 60" style={{ color: accent, overflow: 'visible' }}>
            <path d="M0 53H180" fill="none" stroke="currentColor" opacity=".29" strokeDasharray="3 6" />
            <polyline points={graph} fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinejoin="round"
              pathLength="1" strokeDasharray={`${.16 + .84 * readout} 1`} />
          </svg>
        </div>
      </div>
      <FilmAtmosphere mode={style.id === 'lange-warm-paper' ? 'amber-dust' : 'cyber-pulse'} intensity={.40} />
    </AbsoluteFill>
  );
}
