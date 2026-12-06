import {goldItem,master,skin,applyPackage,initHint} from '../Gold';

import {Volume2,VolumeX,Maximize} from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { Player, Thumbnail, type PlayerRef } from '@remotion/player';
import {
  Play,
  Pause,
  RotateCcw,
  Repeat,
  Monitor,
  Smartphone,
  Scan,
} from 'lucide-react';
import type { VideoAspect } from '../../styles';
import type { CatalogItem } from '../catalog';
import { SafeZoneOverlay } from './SafeZoneOverlay';

interface PreviewPlayerPanelProps {
  editing:boolean; setEditing:(value:boolean)=>void;
  item: CatalogItem;
  inputProps: Record<string, unknown>;
  aspect: VideoAspect;
  onAspectChange: (aspect: VideoAspect) => void;
  showSafeZone: boolean;
  onToggleSafeZone: () => void;
}

function formatTimecode(frame: number, fps: number): string {
  const totalSec = frame / fps;
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  const remFrames = Math.floor(frame % fps);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(remFrames).padStart(2, '0')}`;
}

const ShotThumbnail = React.memo(function ShotThumbnail({ item, inputProps, width, height, frame }: {
  item: CatalogItem; inputProps: Record<string, unknown>; width: number; height: number; frame: number;
}) {
  return <div className="shot-thumbnail" aria-hidden="true">
    <Thumbnail component={item.component} inputProps={inputProps} fps={item.fps} durationInFrames={item.durationInFrames}
      compositionWidth={width} compositionHeight={height} frameToDisplay={frame} style={{ width: '100%', height: '100%' }} />
  </div>;
});

export const PreviewPlayerPanel: React.FC<PreviewPlayerPanelProps> = ({
  item,editing,setEditing,
  inputProps,
  aspect,
  onAspectChange,
  showSafeZone,
  onToggleSafeZone,
}) => {
  const playerRef = useRef<PlayerRef>(null);
  const [isPlaying, setIsPlaying] = useState(item.id!==goldItem.id);
  const [loop, setLoop] = useState(true);
  const [currentFrame, setCurrentFrame] = useState(0);

  const gold=item.id===goldItem.id;
  const [media,bind]=useState<HTMLVideoElement|null>(null);
  const [muted,mute]=useState(false);
  const frame=useRef<HTMLIFrameElement>(null);
  const position=useRef(0);
  const resume=useRef(false);
  const styleId=String(inputProps.styleId);

  useEffect(()=>{
    if(!gold||!media)return;
    let raf=0;
    const sync=()=>{position.current=media.currentTime;setCurrentFrame(Math.min(item.durationInFrames-1,Math.floor(media.currentTime*45+.001)))};
    const tick=()=>{sync();if(!media.paused)raf=requestAnimationFrame(tick)};
    const start=()=>{setIsPlaying(true);resume.current=true;cancelAnimationFrame(raf);tick()};
    const stop=()=>{setIsPlaying(false);resume.current=false;cancelAnimationFrame(raf);sync()};
    const ready=()=>{media.currentTime=Math.min(position.current,media.duration-.03);if(resume.current)void media.play().catch(()=>setIsPlaying(false))};
    media.addEventListener('play',start);media.addEventListener('pause',stop);media.addEventListener('seeked',sync);
    if(media.readyState)ready();else media.addEventListener('loadedmetadata',ready);
    return ()=>{cancelAnimationFrame(raf);media.removeEventListener('play',start);media.removeEventListener('pause',stop);media.removeEventListener('seeked',sync);media.removeEventListener('loadedmetadata',ready)};
  },[media,gold,item.durationInFrames]);
  useEffect(()=>{if(media){media.loop=loop;media.muted=muted}},[media,loop,muted]);
  useEffect(()=>{
    const d=frame.current?.contentDocument;if(!d||!editing||!media)return;
    const css=d.getElementById('studio-css')||d.createElement('style');
    css.id='studio-css';css.textContent=skin(styleId,aspect,true,inputProps.layout==='daodao');d.head.appendChild(css);applyPackage(d,inputProps);if(inputProps.layout==="daodao")initHint(d);
  },[inputProps,media,editing,aspect,styleId]);
    const compWidth = aspect === 'landscape' ? 1920 : 1080;
  const compHeight = aspect === 'landscape' ? 1080 : 1920;

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;

    const onFrameUpdate = (e: { detail: { frame: number } }) => {
      setCurrentFrame(e.detail.frame);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    player.addEventListener('frameupdate', onFrameUpdate);
    player.addEventListener('play', onPlay);
    player.addEventListener('pause', onPause);

    return () => {
      player.removeEventListener('frameupdate', onFrameUpdate);
      player.removeEventListener('play', onPlay);
      player.removeEventListener('pause', onPause);
    };
  }, [item.id, aspect]);

  useEffect(() => {
    if(gold)return;
    setCurrentFrame(0);
    const motion = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsPlaying(motion);
    playerRef.current?.seekTo(0);
    if (motion) playerRef.current?.play();
    else playerRef.current?.pause();
  }, [item.id, aspect]);

  const handleTogglePlay = () => {
    if(gold){if(media?.paused)void media.play();else media?.pause();return}
    const player = playerRef.current;
    if (!player) return;
    if (isPlaying) {
      player.pause();
    } else {
      player.play();
    }
  };

  const handleSeek = (nextFrame: number) => {
    const clamped = Math.max(0, Math.min(item.durationInFrames - 1, nextFrame));
    setCurrentFrame(clamped);
    if(gold){position.current=clamped/45;if(media)media.currentTime=position.current;return}
    playerRef.current?.seekTo(clamped);
  };

  const handleReplay = () => {
    handleSeek(0);if(gold){void media?.play();return}
    playerRef.current?.play();
  };

  return (
    <section className="vsk-stage-column" aria-label="实时动画审片台">
      {/* Stage Top Toolbar */}
      <div className="vsk-stage-toolbar">
        <div className="vsk-stage-heading">
          <span className={`vsk-kind-badge ${item.kind}`}>
            {item.kind === 'template' ? '整片样片' : item.kind === 'fx' ? '镜头特效' : '视觉组件'}
          </span>
          <h2>{item.name}</h2>
          <code className="vsk-id-chip">{item.id}</code>
        </div>

        <div className="vsk-stage-controls">
          <div className="vsk-segmented" role="group" aria-label="画幅比例">
            <button
              type="button"
              className={aspect === 'landscape' ? 'active' : ''}
              onClick={() => onAspectChange('landscape')}
            >
              <Monitor size={15} />
              <span>16:9 横屏</span>
            </button>
            <button
              type="button"
              className={aspect === 'portrait' ? 'active' : ''}
              onClick={() => onAspectChange('portrait')}
            >
              <Smartphone size={15} />
              <span>9:16 竖屏</span>
            </button>
          </div>

          <button
            type="button"
            className={`vsk-ghost-toggle ${showSafeZone ? 'active' : ''}`}
            onClick={onToggleSafeZone}
            title="叠加抖音 / B 站平台安全区参考线"
          >
            <Scan size={15} />
            <span>安全区参考线</span>
          </button>
        </div>
      </div>

      {/* Signature Cinema Monitor Aperture Well */}
      <div className="vsk-monitor-well">
        <div className="vsk-monitor-bezel">
          <div className="vsk-bezel-left">
            <span className={`vsk-live-dot ${isPlaying ? 'playing' : ''}`} />
            <span>{gold?(editing?'HTML LIVE':'MP4'):'REMOTION LIVE'}</span>
            <span className="vsk-bezel-sep">·</span>
            <span>
              {gold&&!editing&&aspect==='portrait'?'720 × 1280':compWidth+' × '+compHeight}
            </span>
            <span className="vsk-bezel-sep">·</span>
            <span>{item.fps} FPS</span>
          </div>
          <div className="vsk-bezel-right">
            <span>{formatTimecode(currentFrame, item.fps)}</span>
            <span className="vsk-bezel-sep">/</span>
            <span>{formatTimecode(item.durationInFrames, item.fps)}</span>
          </div>
        </div>

        <div className="vsk-viewport-stage">
          <div className={`vsk-viewport-frame ${aspect} ${gold?"gold-view":""}`}>
            {gold?<div className="gold-film" style={{background:'#17130F'}}>
              {editing?<iframe title="暖金母版预览" src={master} ref={frame} allowFullScreen onLoad={e=>bind(e.currentTarget.contentDocument?.querySelector('video')??null)}/>:
              <video ref={bind} playsInline preload="auto" src="./gold/clean.mp4" onClick={handleTogglePlay}/>}
            </div>:<Player
              key={`${item.id}-${aspect}`}
              ref={playerRef}
              component={item.component}
              inputProps={inputProps}
              durationInFrames={item.durationInFrames}
              compositionWidth={compWidth}
              compositionHeight={compHeight}
              fps={item.fps}
              loop={loop}
              autoPlay={!window.matchMedia('(prefers-reduced-motion: reduce)').matches}
              controls={false}
              clickToPlay
              style={{
                width: '100%',
                height: '100%',
              }}
            />
            }{showSafeZone && <SafeZoneOverlay aspect={aspect} gold={gold} />}
          </div>
        </div>

        {/* Custom Broadcast Transport Bar */}
        <div className="vsk-transport-bar">
          <div className="vsk-transport-buttons">
            <button
              type="button"
              className="vsk-icon-btn primary"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? '暂停播放' : '开始播放'}
            >
              {isPlaying ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button
              type="button"
              className="vsk-icon-btn"
              onClick={handleReplay}
              aria-label="从头重播"
              title="从头重播"
            >
              <RotateCcw size={15} />
            </button>
            <button
              type="button"
              className={`vsk-icon-btn ${loop ? 'active' : ''}`}
              onClick={() => setLoop((v) => !v)}
              aria-label="循环播放"
              title={loop ? '循环播放：已开启' : '循环播放：已关闭'}
            >
              <Repeat size={15} />
            </button>
            {gold&&<><button className="vsk-icon-btn" aria-label={muted?'打开声音':'静音'} onClick={()=>mute(!muted)}>{muted?<VolumeX size={15}/>:<Volume2 size={15}/>}</button><button className="vsk-icon-btn" aria-label="全屏审片" onClick={e=>document.fullscreenElement?document.exitFullscreen():e.currentTarget.closest('.vsk-monitor-well')?.requestFullscreen()}><Maximize size={15}/></button></>}
          </div>

          <input
            type="range"
            className="vsk-scrubber"
            min={0}
            max={item.durationInFrames - 1}
            value={currentFrame}
            onChange={(e) => handleSeek(Number(e.target.value))}
            aria-label="帧进度条"
          />

          <span className="review-time">{[currentFrame,item.durationInFrames].map(x=>Math.floor(x/item.fps/60)+':'+String(Math.floor(x/item.fps)%60).padStart(2,'0')).join(' / ')}</span>
          <div className="vsk-frame-readout">
            F{String(currentFrame).padStart(3, '0')} / {String(item.durationInFrames).padStart(3, '0')}
          </div>
        </div>
      </div>

      {gold&&<div className="gold-mode"><div className="vsk-segmented"><button className={!editing?'active':''} onClick={()=>setEditing(false)}>定稿样片</button><button className={editing?'active':''} onClick={()=>setEditing(true)}>编辑母版</button></div><small>{editing?'母版 · 气口精修前':'定稿 · 原声原画'}{aspect==='landscape'?' · 竖片居中':''}</small></div>}
      {/* Chapter Quick Jump Bar (For Multi-Scene Templates) or Description Footer */}
      {item.chapters && item.chapters.length > 0 ? (
        <div className="vsk-chapter-strip" aria-label="分镜节拍跳转">
          <span className="vsk-chapter-label">分镜时间线 <small>{item.chapters.length} SHOTS</small></span>
          <div className="vsk-chapter-pills">
            {item.chapters.map((ch, idx) => {
              const nextFrame = item.chapters?.[idx + 1]?.frame ?? item.durationInFrames;
              const isCurrent = currentFrame >= ch.frame && currentFrame < nextFrame;
              return (
                <button
                  key={ch.label}
                  type="button"
                  aria-label={ch.label}
                  className={`vsk-chapter-pill ${isCurrent ? 'active' : ''}`}
                  onClick={() => handleSeek(ch.frame)}
                >
                  {gold?<div className="shot-thumbnail"><img alt="" src={'./assets/vault/cinema-desert-monolith.jpg'}/></div>:<ShotThumbnail item={item} inputProps={inputProps} width={compWidth} height={compHeight}
                    frame={Math.min(nextFrame - 1, ch.frame + Math.round((nextFrame - ch.frame) * .62))} />}
                  <span>{ch.label}<small>{(ch.frame / item.fps).toFixed(1)}s</small></span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="vsk-stage-summary">{item.summary}</p>
      )}
    </section>
  );
};
