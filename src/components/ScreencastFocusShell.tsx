import { OffthreadVideo, useVideoConfig } from 'remotion';
import { Check, ListChecks, MousePointer2, Plus } from 'lucide-react';
import { useCinema, VaultImage } from '../cinema/material';
import { clamp01, clipRevealStyle, ease, seg } from '../motion/motionKit';
import { CinemaMasthead, CinemaSheet, StillWave } from './cinemaSheet';

export interface ScreencastFocusShellProps {
  stepLabel?: string;
  chapterTitle?: string;
  hintText?: string;
  progressText?: string;
  videoSrc?: string;
  zoomScale?: number;
  focusXPercent?: number;
  focusYPercent?: number;
  caption?: string;
  captionRailTitle?: string;
  offscreenNote?: string;
}

export const defaultScreencastFocusShellProps: Required<Omit<ScreencastFocusShellProps, 'captionRailTitle' | 'offscreenNote'>> = {
  stepLabel: '03 计划模式',
  chapterTitle: '点输入框旁「+」开启计划模式',
  hintText: '先核对修改范围',
  progressText: '03 / 08',
  videoSrc: '',
  zoomScale: 1.48,
  focusXPercent: 32,
  focusYPercent: 78,
  caption: '选择计划模式后，逐项核对待修改的文件和执行步骤。',
};

function PlanDemo({ open }: { open: number }) {
  const { style, assets, ink, muted, accent, mono, dark } = useCinema();
  const edge = `color-mix(in srgb,${ink} 22%, transparent)`;
  return <div data-vsk-demo style={{ position: 'relative', width: '100%', height: '100%', containerType: 'size', overflow: 'hidden',
    color: ink, background: `radial-gradient(ellipse at 65% 34%,${style.colors.cardBg},${style.colors.canvasBgAlt} 77%)` }}>
    <div style={{ position: 'absolute', inset: '0 0 26% 45%', overflow: 'hidden', borderLeft: `1px solid ${edge}` }}>
      <VaultImage src={assets.hero} alt="计划工作台实物预览" style={{ objectPosition: '48% 48%' }} />
    </div>
    <div style={{ position: 'absolute', left: '15%', width: '28%', top: '32%' }}>
      <b style={{ display: 'block', fontSize: 'clamp(20px,3.1cqw,38px)', fontWeight: 780 }}>修改计划</b>
      {['调整按钮布局', '核对窄屏热区'].map((row, index) => <div key={row} style={{ display: 'flex', gap: '1cqw', alignItems: 'baseline',
        color: muted, borderTop: `1px solid ${edge}`, marginTop: '1cqh', paddingTop: '.8cqh', fontSize: 'clamp(15px,2.1cqw,26px)', whiteSpace: 'nowrap' }}>
        <i style={{ font: `italic 600 .85em ${mono}` }}>0{index + 1}</i>{row}
      </div>)}
    </div>
    <div style={{ position: 'absolute', inset: '73% 0 0', borderTop: `1px solid ${edge}`,
      background: `linear-gradient(160deg,${style.colors.cardBg},${style.colors.canvasBgAlt})` }}>
      <div style={{ position: 'absolute', left: '23%', top: '12%', display: 'flex', alignItems: 'center', gap: '1.8cqw' }}>
        <div style={{ position: 'relative', width: '5.4cqw', height: '5.4cqw', display: 'grid', placeItems: 'center', borderRadius: 6,
          border: `1px solid ${edge}`, background: style.colors.cardBg, boxShadow: 'inset 0 1px #fff6,0 2px 4px #0002' }}>
          <Plus size="56%" strokeWidth={2} />
          <MousePointer2 size="55%" fill={ink} color={dark ? '#29343b' : '#fff'} style={{ position: 'absolute', left: '72%', top: '70%',
            transform: `translate(${(1 - open) * 20}px,${(1 - open) * 10}px)` }} />
        </div>
        <div style={{ ...clipRevealStyle(open), display: 'flex', alignItems: 'center', gap: '1cqw', padding: '.6cqh 1.2cqw',
          borderLeft: `2px solid ${accent}`, background: style.colors.cardBg, fontSize: 'clamp(16px,2.2cqw,27px)', whiteSpace: 'nowrap' }}>
          <ListChecks size="1.1em" color={muted} /><b>计划模式 · Plan Mode</b><Check size=".9em" color={style.colors.success} />
        </div>
      </div>
    </div>
  </div>;
}

export function ScreencastFocusShell({
  stepLabel = defaultScreencastFocusShellProps.stepLabel, chapterTitle = defaultScreencastFocusShellProps.chapterTitle,
  hintText = defaultScreencastFocusShellProps.hintText, progressText = defaultScreencastFocusShellProps.progressText,
  videoSrc = '', zoomScale = defaultScreencastFocusShellProps.zoomScale,
  focusXPercent = defaultScreencastFocusShellProps.focusXPercent, focusYPercent = defaultScreencastFocusShellProps.focusYPercent,
  topicDemo,caption = defaultScreencastFocusShellProps.caption, captionRailTitle, offscreenNote,
}: ScreencastFocusShellProps & {topicDemo?:boolean}) {
  const { frame, fps, portrait, paper, ink, muted, mono, accent, display, style, dark } = useCinema();
  const { durationInFrames } = useVideoConfig();
  const end = Math.max(1, (durationInFrames - 24) * 24 / fps);
  const time = Math.min(frame * 24 / fps, end);
  const entrance = seg(time, 0, Math.min(18, end * .45), ease.camera);
  const start = Math.min(36, end * .49);
  const push = seg(time, start, Math.min(76, end), ease.push);
  const zoom = 1 + ((Number.isFinite(zoomScale) && zoomScale > 0 ? zoomScale : 1) - 1) * push;
  const x = Number.isFinite(focusXPercent) ? clamp01(focusXPercent / 100) * 100 : 50;
  const y = Number.isFinite(focusYPercent) ? clamp01(focusYPercent / 100) * 100 : 50;
  const origin = `${x}% ${y}%`;
  const edge = `color-mix(in srgb,${ink} 26%,transparent)`;
  const steel = dark ? '#606d74' : '#9c9a91';

  return <CinemaSheet id="screencast-focus-shell">
    <CinemaMasthead label={stepLabel} index={progressText} title={chapterTitle} />
    <div style={{ flex: 1, minHeight: 0, display: 'grid', padding: portrait ? '22px 10px 18px' : '22px 14px 30px', gap: portrait ? 27 : 48,
      gridTemplateColumns: portrait ? 'minmax(0,1fr)' : 'minmax(0,76fr) minmax(0,24fr)',
      gridTemplateRows: portrait ? 'minmax(0,2.8fr) minmax(0,1fr)' : 'minmax(0,1fr)' }}>
      <div style={{ minHeight: 0, minWidth: 0, perspective: 1600, transformStyle: 'preserve-3d', position: 'relative' }}>
        <div data-vsk-workstation style={{ position: 'absolute', inset: portrait ? '2% 1% 2%' : '2% 0 3%', minWidth: 0, minHeight: 0,
          display: 'flex', flexDirection: 'column', padding: '0 8px 10px', borderRadius: 14, border: `1px solid ${steel}`,
          background: 'linear-gradient(117deg,#393e40,#676968 23%,#343b3d 56%,#86867c 94%,#414749)',
          boxShadow: 'inset 0 2px 1px #fff9,inset 0 -2px 2px #06090cc9,0 5px 0 -1px #414547,0 9px 0 -4px #747670,0 25px 37px -18px #0009,0 48px 68px -36px #0007',
          transform: `rotateX(${(1 - entrance) * 8}deg) rotateY(${(1 - entrance) * -5}deg) translateZ(${(1 - entrance) * -62}px)` }}>
          <div style={{ flexShrink: 0, height: portrait ? 44 : 40, padding: '0 16px', display: 'flex', alignItems: 'center', gap: 9 }}>
            {['#b48e86', '#b9ad87', '#8ba699'].map(color => <i key={color} aria-hidden style={{ width: 10, height: 10, borderRadius: '50%',
              background: `radial-gradient(at 32% 22%,#f4efe0,${color} 36%,#343a39 94%)`, boxShadow: '0 1px 1px #141818' }} />)}
            <span style={{ paddingLeft: 10, color: '#fff', font: `600 15px ${mono}`, letterSpacing: 1.4, textShadow: '0 1px 3px #13191b' }}>
              {videoSrc ? 'CAPTURE' : 'DEMO / 界面示例'}
            </span>
            <i aria-hidden style={{ marginLeft: 'auto', width: 62, height: 5, background: 'repeating-linear-gradient(90deg,#2228 0 2px,transparent 2px 5px)' }} />
          </div>
          <div data-vsk-recording style={{ flex: 1, minHeight: 0, position: 'relative', overflow: 'hidden', background: '#14191c',
            border: '1px solid #1a2022', borderRadius: '4px 4px 7px 7px' }}>
            <div data-vsk-zoom style={{ width: '100%', height: '100%', transformOrigin: origin, transform: `scale(${zoom})` }}>
              {/* 留边时把源图的热点对齐到同一比例的视口坐标，横竖素材都能沿指定点推近。 */}
              {videoSrc ? <OffthreadVideo src={videoSrc} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain', objectPosition: origin }} />
                : topicDemo?<div style={{height:'100%',display:'grid',placeContent:'center',textAlign:'center',color:'white',background:'#221c16',fontSize:72,fontWeight:750}}><span style={{fontSize:36,color:'#efcd91'}}>{hintText}</span>{chapterTitle}</div>: <PlanDemo open={seg(time, start, Math.min(start + 18, end), ease.reveal)} />}
            </div>
          </div>
        </div>
      </div>
      <aside data-vsk-caption-rail style={{ minWidth: 0, minHeight: 0, display: 'grid', alignContent: 'center', alignItems: 'center',
        gridTemplateColumns: portrait ? 'minmax(0,.76fr) minmax(0,1.24fr)' : 'minmax(0,1fr)', gap: portrait ? 30 : 35,
        padding: portrait ? '21px 24px' : '28px 23px', alignSelf: portrait ? 'stretch' : 'center',
        borderBlock: `1px solid ${edge}`, background: `linear-gradient(122deg,color-mix(in srgb,${paper} 68%,transparent),color-mix(in srgb,${style.colors.cardBg} 65%,${steel}23))` }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ color: muted, font: `600 20px ${mono}`, letterSpacing: '.12em' }}>FOCUS</div>
          <b style={{ display: 'block', fontFamily: display, fontVariantNumeric: 'tabular-nums', fontWeight: 830,
            fontSize: portrait ? 72 : 77, fontStyle: 'italic', lineHeight: 1.13, letterSpacing: '-.07em', marginBlock: 4 }}>
            {zoom.toFixed(2)}<small style={{ fontFamily: mono, marginLeft: 9, fontSize: '.47em' }}>×</small>
          </b>
          <div aria-hidden style={{ position: 'relative', height: 11, margin: '9px 3px 0', borderBottom: `1px solid ${edge}`,
            background: `repeating-linear-gradient(to right,${muted} 0 1px,transparent 1px 5%)` }}>
            <i style={{ position: 'absolute', top: -3, bottom: -3, left: `${5 + push * 88}%`, width: 3, background: accent }} />
          </div>
        </div>
        <div style={{ minWidth: 0 }}>
          <strong style={{ display: 'block', fontSize: portrait ? 37 : 39, fontWeight: 760, lineHeight: 1.29, color: ink }}>
            {captionRailTitle || hintText}
          </strong>
          {captionRailTitle && hintText && <div style={{ color: muted, fontSize: 25, lineHeight: 1.35, marginTop: 9 }}>{hintText}</div>}
          {offscreenNote && <div style={{ color: muted, fontSize: portrait ? 27 : 25, lineHeight: 1.38, marginTop: 9 }}>{offscreenNote}</div>}
        </div>
      </aside>
    </div>
    <footer style={{ flexShrink: 0, borderTop: `1px solid ${ink}`, padding: '15px 2px 6px', display: 'grid',
      gridTemplateColumns: portrait ? 'minmax(0,1fr) 17%' : 'minmax(0,1fr) 19%', alignItems: 'center', gap: portrait ? 21 : 40 }}>
      <span style={{ color: ink, fontSize: portrait ? 31 : 35, lineHeight: 1.38, fontWeight: 550, textWrap: 'balance' }}>{caption}</span>
      <StillWave color={accent} style={{ display: 'block', height: 31 }} />
    </footer>
  </CinemaSheet>;
}
