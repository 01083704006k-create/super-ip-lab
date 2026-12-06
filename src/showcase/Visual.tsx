import {createRoot} from 'react-dom/client';
import {Thumbnail} from '@remotion/player';
import {SHOWCASE_CATALOG} from './catalog';
import {setShowcaseAssetBase} from '../cinema/vault';
import type {Insert} from './Diy';
setShowcaseAssetBase(new URL('../',location.href).href);
const box=document.createElement('div');
box.id='lan-visual';
document.getElementById('diy-layer')!.append(box);
const root=createRoot(box);
let last='',prev:Insert|undefined,theme='';
function draw(){
 const {time,visuals,skin}=(window as any).lanScene;
 const card=visuals.find((x:Insert)=>time>=x.at&&time<x.at+x.duration);
 const item=card&&SHOWCASE_CATALOG.find(x=>x.id===card.id&&x.kind==='component');
 if(!item){if(prev)root.render(null);prev=undefined;box.hidden=true;return}
 const frame=Math.min(item.durationInFrames-1,Math.floor((time-card.at)*item.durationInFrames/card.duration));
 if(prev===card&&last===String(frame)&&theme===skin)return;
 last=String(frame);prev=card;theme=skin;box.hidden=false;
 box.style.cssText='position:absolute;z-index:5;right:6.2%;top:28%;width:416px;height:234px;border-radius:13px;overflow:hidden;box-shadow:0 7px 24px #0005;background:#191713';
 root.render(<Thumbnail key={item.id} component={item.component} inputProps={{...card.props,styleId:skin==='lange-gold'?'lange-warm-paper':skin}} compositionWidth={1920} compositionHeight={1080} durationInFrames={item.durationInFrames} fps={item.fps} frameToDisplay={frame} style={{width:'100%',height:'100%'}}/>)
}
document.addEventListener('lan-frame',draw);draw()
