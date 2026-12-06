import {skin,initHint,applyPackage,readPackage,storageKey} from './Gold';
import {SafeZoneOverlay} from './components/SafeZoneOverlay';
import {useLayoutEffect} from 'react';
import {useEffect,useRef,useState} from 'react';

import {Play,Pause,RotateCcw,Volume2,VolumeX,ArrowLeft,Maximize2,LayoutGrid} from 'lucide-react';

import './compare.css';

const points=[0,29.4,34.71,41.83,57.69,67.43];
const ids=['lange-warm-paper','nordic-mist-blue','crisp-violet','obsidian-glass'];
const labels=['蓝哥暖纸电影','冰川雾蓝','清锐紫白','暗黑发布会'];
const names=['暖纸宋韵','雾蓝专访','紫白重点','暗夜纪实'];
const parts=['盲盒','规则','42 秒穿搭','观众视角'];
function Dress({i,t}:{i:number,t:number}){
 const [doc,setDoc]=useState<Document|null>(null);
 useLayoutEffect(()=>{
   if(!doc)return;
   const update=()=>{
     const style=doc.getElementById('compare-skin')!;
     style.textContent=skin(ids[i],'portrait',false,localStorage.getItem('lan-layout')!=='original');
     applyPackage(doc,{...readPackage(),styleId:ids[i]});
   };
   const sync=(e:StorageEvent)=>{if(e.key===storageKey||e.key==='lan-layout')update()};
   update();window.addEventListener('storage',sync);window.addEventListener('pageshow',update);
   return ()=>{window.removeEventListener('storage',sync);window.removeEventListener('pageshow',update)};
 },[doc]);
 useLayoutEffect(()=>{doc?.dispatchEvent(new CustomEvent('cliptime',{detail:t}))},[doc,t]);
 return <iframe className="master-layers" title={labels[i]} tabIndex={-1} src="./gold/layers-full.html" onLoad={e=>{
   const d=e.currentTarget.contentDocument!;
   const sheet=d.createElement('style');sheet.id='compare-skin';d.head.appendChild(sheet);initHint(d);setDoc(d);
 }}/>;
}
export function Compare(){
 const video=useRef<HTMLVideoElement>(null);
 const root=useRef<HTMLDivElement>(null);
 const [safe,showSafe]=useState(false);
 const [time,set]=useState(0),[playing,play]=useState(false),[muted,mute]=useState(false),[solo,pick]=useState(-1);
 const k=Math.max(0,points.filter(p=>p<=time).length-1);
 const toggle=()=>{const v=video.current!;if(v.paused)void v.play();else v.pause()};
 useEffect(()=>{
 const v=video.current!;
 const layers=Array.from(root.current!.querySelectorAll('canvas')).map(c=>c.getContext('2d',{alpha:false})!);
 let r=0,live=true,prev=-1;
 const testing=new URLSearchParams(location.search).has('audit');
 let frames=0,black=0,flash=0,loops=0,lastLight=0;
 const meter=document.createElement('canvas');meter.width=18;meter.height=32;
 const probe=meter.getContext('2d',{willReadFrequently:true})!;
 
 function draw(t:number){
   if(!live||v.readyState<2||v.seeking||t===prev)return;
   for(const ctx of layers)ctx.drawImage(v,0,0,720,1280);
   if(testing){
     probe.drawImage(layers[0].canvas,0,0,18,32);
     const pixels=probe.getImageData(0,0,18,32).data;
     let l=0;for(let i=0;i<pixels.length;i+=4)l+=pixels[i+1]/576;
     if(l<5||l>250)black++;
     if(prev>68&&t<.5)loops++;
     if(prev>=0&&Math.abs(t-prev)<.1&&Math.abs(lastLight-l)>30)flash++;
     lastLight=l;frames++;
     const out=root.current?.querySelector('output');
     if(out)out.textContent='采样 '+frames+' 帧 · 黑白帧 '+black+' · 亮度突变 '+flash+' · 循环 '+loops;
   }
   prev=t;set(t);
 }
 const supported=typeof v.requestVideoFrameCallback==='function';
 function tick(){if(!live)return;
   if(supported)r=v.requestVideoFrameCallback((_,meta)=>{draw(meta.mediaTime);tick()});
   else r=requestAnimationFrame(()=>{draw(v.currentTime);tick()});
 }
 const refresh=()=>draw(v.currentTime);
 v.addEventListener('loadeddata',refresh);v.addEventListener('seeked',refresh);refresh();
 function key(e:KeyboardEvent){if(e.code==='Space'&&e.target===document.body){e.preventDefault();toggle()}if(e.key==='Escape')pick(-1)}
 tick();window.addEventListener('keydown',key);return()=>{live=false;if(supported)v.cancelVideoFrameCallback(r);else cancelAnimationFrame(r);
 v.removeEventListener('loadeddata',refresh);v.removeEventListener('seeked',refresh);window.removeEventListener('keydown',key)}
 },[]);
 return <div className="vsk-shell comparison" ref={root}>
 <header><img src="./super-ip-lab.svg" width="36" height="36" alt=""/><b>SUPER IP LAB</b><a href="./"><ArrowLeft size={15}/>返回蓝哥工作台</a></header>
 <main><div className="compare-heading"><div><small>蓝哥　 /　从观众的好奇心开始　·　全片</small><h1>我的视频 · 四种配色</h1></div>
 <div className="chooser">{['同屏对比',...names].map((n,j)=><button key={n} onClick={()=>pick(j-1)} aria-pressed={solo===j-1}>{j===0&&<LayoutGrid size={14}/>}{n}</button>)}</div></div>
 <video hidden ref={video} onPlay={()=>play(true)} onPause={()=>play(false)} src="./gold/clean.mp4" onLoadedMetadata={e=>{e.currentTarget.currentTime=Number(new URLSearchParams(location.search).get("t"))||(location.search.includes("hint")?35.35:0)}} preload="auto" playsInline loop muted={muted}/>
 <div className={'filmgrid '+(solo>=0?'single':'')}>{names.map((n,i)=><article key={n} hidden={solo!==-1&&solo!==i}>
 <button className="film" aria-label={solo===-1?'放大'+n:'返回同屏对比'} onClick={()=>pick(solo===-1?i:-1)}>
 <canvas width="720" height="1280"/><Dress i={i} t={time}/>{safe&&<SafeZoneOverlay aspect="portrait" gold/>}
 </button><button className="variant" onClick={()=>pick(solo===-1?i:-1)}><b>{labels[i]}</b><span>{n}</span>{solo===-1?<Maximize2 size={13}/>:<LayoutGrid size={13}/>}</button></article>)}</div>
 <div className="compare-bar"><button className="go" onClick={toggle} aria-label={playing?'暂停':'播放'}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'暂停':'播放原声'}</button>
 <button aria-label="重播" onClick={()=>{video.current!.currentTime=0;void video.current!.play()}}><RotateCcw size={17}/></button>
 <input type="range" aria-label="同步进度" min={0} max={69.15} step={.01} value={time} onChange={e=>{video.current!.currentTime=Number(e.target.value)}}/>
 <code>{time.toFixed(1)} / 69.2 s</code><button aria-label={muted?'开声音':'静音'} onClick={()=>mute(!muted)}>{muted?<VolumeX size={18}/>:<Volume2 size={18}/>}</button></div>
 {new URLSearchParams(location.search).has('audit')&&<output/>}
 <footer><button aria-pressed={safe} onClick={()=>showSafe(!safe)}>安全区参考线</button><span>点击画面{solo===-1?'放大单看':'返回同屏'}，拖动进度条同步对比。</span><div>{['开场',...parts,'总结'].map((x,j)=><button key={x} aria-pressed={(k===j)} onClick={()=>video.current!.currentTime=points[j]+.55}>{x}</button>)}</div></footer>
 </main></div>
}
