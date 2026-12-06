import React from 'react';
import layout from '../goldBounds.json';
import type { VideoAspect } from '../../styles';

interface SafeZoneOverlayProps {
  aspect: VideoAspect; gold?:boolean;
}

export const SafeZoneOverlay: React.FC<SafeZoneOverlayProps> = ({ aspect, gold }) => {
  if(gold){
    const top=layout['safe-top'],bottom=layout['safe-bottom'],start=layout['safe-rail-start'],right=layout['safe-right-nameplate'];
    return <svg viewBox="0 0 1080 1920" aria-label="原版模板安全区" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none',zIndex:10}}>
      <g fill="rgba(220,75,70,.18)" stroke="#e8c37f" strokeWidth="2">
        <rect width="1080" height={top}/><rect x={1080-right} y={start} width={right} height={1920-start-bottom}/><rect y={1920-bottom} width="1080" height={bottom}/>
      </g>
    </svg>
  }
  if (aspect === 'portrait') {
    return (
      <div className="vsk-safe-overlay" aria-hidden="true">
        <div className="vsk-safe-top-portrait"><span>顶部导航 · 288 px</span></div>
        <div className="vsk-safe-right-portrait"><span>右侧互动栏</span></div>
        <div className="vsk-safe-bottom-portrait"><span>作者简介与弹幕 · 420 px</span></div>
      </div>
    );
  }

  return (
    <div className="vsk-safe-overlay" aria-hidden="true">
      <div className="vsk-safe-top-landscape">
        <span>顶部章节 HUD 安全带</span>
      </div>
      <div className="vsk-safe-bottom-landscape">
        <span>底部双行字幕安全带（兼容 B 站 / 抖音横屏进度条）</span>
      </div>
      <div className="vsk-safe-inner-landscape">
        <span className="vsk-safe-tag">16:9 横屏主视觉安全区</span>
      </div>
    </div>
  );
};
