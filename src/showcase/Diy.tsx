import {visualDefaults} from './visualDefaults';
import {useState} from 'react';
import {Undo2,Redo2,Play,Plus,X} from 'lucide-react';
import {fonts,face,targets} from './Fonts';
import {SHOWCASE_CATALOG,getNestedValue,setNestedValue,type CatalogItem} from './catalog';
const items=SHOWCASE_CATALOG.filter(x=>x.kind==='component');
export type Insert={at:number;duration:number;id:string;props:Record<string,unknown>};
type Cut={at:number;name:string};
export type Mix={visuals?:Insert[];fonts?:Record<string,number>;heading?:string;particles?:string[];strength?:number;cuts?:Cut[]};
const media=()=>document.querySelector<HTMLIFrameElement>('.gold-film iframe')?.contentDocument?.querySelector('video');
export function Diy({edits,mix,update,undo,redo,exit,library}:{edits:Record<string,Record<string,unknown>>;library:()=>void;mix:Mix;update:(m:Mix)=>void;undo?:()=>void;redo?:()=>void;exit:()=>void}){
 const [target,setTarget]=useState('主标题');
 const [chosen,choose]=useState(-1);
 const cards=mix.visuals??[],current=cards.find(x=>x.at===chosen)??cards.at(-1);
 function insert(x:CatalogItem){
   const v=media();if(!v)return;
   const start=Math.min(62.9,v.currentTime);
   const near=cards.find(c=>start>=c.at&&start<c.at+c.duration);
   const at=near?.at??start;
   const card={at,duration:4,id:x.id,props:edits[x.id]??{...x.defaultProps,...visualDefaults[x.id]}};
   choose(at);update({...mix,visuals:[...cards.filter(c=>Math.abs(c.at-at)>=4),card].sort((a,b)=>a.at-b.at)});watch(at)
 }
 const [at,place]=useState(41.8222);
 const cuts=mix.cuts??[],particles=mix.particles??[];
 const selected=cuts.find(x=>Math.abs(at-x.at)<.72);
 function watch(start?:number){
   const v=media();if(!v)return;
   if(start!==undefined)v.currentTime=Math.max(0,start);
   void v.play().catch(()=>{});
 }
 function remove(c:Cut){update({...mix,cuts:cuts.filter(x=>x!==c)})}
 function transition(name:string){
   update({...mix,cuts:[...cuts.filter(x=>Math.abs(at-x.at)>=.72),{name,at}].sort((a,b)=>a.at-b.at)});
   watch(at-1.15)
 }
 return <section className="diy-tools">
 <button className="back-library" onClick={exit}>← 返回素材目录</button>
 <div className="diy-row"><b>蓝哥 DIY</b><button disabled={!undo} onClick={undo} aria-label="撤销" title="撤销"><Undo2 size={16}/></button><button disabled={!redo} onClick={redo} aria-label="重做" title="重做"><Redo2 size={16}/></button></div>
 <h3>主标题特效 <small>可叠加字体</small></h3>
 <div className="choices">{['原版标题','经典宋体','醒目黑体','流光标题','霓虹呼吸','鎏金浮雕','电影描边','双色渐变'].map((n,i)=><button key={n} aria-pressed={(mix.heading||'原版标题')===n} onClick={()=>{const next={...mix.fonts};if(i===1||i===2)delete next.主标题;update({...mix,heading:n,fonts:next});if(i===3||i===4)watch()}}><b className={'type'+i}>字</b>{n}</button>)}</div>
 <details open className="lan-shelf"><summary>字体素材库 · 20 款</summary>
 <style>{fonts.map((_,i)=>i<12?"":face(i)).join('')}</style>
 <div className="choices">{Object.keys(targets).map(n=><button key={n} aria-pressed={target===n} onClick={()=>setTarget(n)}>{n}</button>)}</div>
 <small>前 12 款可随 HTML 携带，后 8 款使用本机字体。</small>
 <div className="lan-fonts choices">{fonts.map(([name,,weight],i)=><button key={name} aria-label={name} aria-pressed={mix.fonts?.[target]===i} onClick={()=>update({...mix,fonts:{...mix.fonts,[target]:i}})}>{i<12?<svg width="84" height="26" fill="currentColor" aria-hidden="true"><use href={'./font-samples.svg#f'+i}/></svg>:<span style={{fontFamily:'Lan'+i,fontWeight:weight??400}}>流量选题</span>}<small>{name}</small></button>)}</div>
 <button className="here" onClick={()=>{const next={...mix.fonts};delete next[target];update({...mix,fonts:next})}}>恢复{target}原字体</button>
 </details>
 <details className="lan-shelf" open><summary>视觉组件 · 8 款</summary>
 <small>停在想加的位置，点选组件。右上角显示 4 秒，同一时段可换款。</small>
 <div className="choices">{items.map((x,i)=><button key={x.id} title={x.name} aria-pressed={current?.id===x.id} onClick={()=>insert(x)}>{['目录高亮','录屏推镜','结尾回顾','数字扫光','三维分层','打勾对比','五轨作品墙','分屏对决'][i]}</button>)}</div>
 {cards.map(c=><div key={c.at} className="diy-row cut"><button onClick={()=>{choose(c.at);watch(c.at)}}><Play size={13}/>{c.at.toFixed(1)}s {items.find(x=>x.id===c.id)?.shortLabel}</button><button aria-label="删除组件" onClick={()=>update({...mix,visuals:cards.filter(x=>x!==c)})}><X size={14}/></button></div>)}
 {current&&<details open><summary>改组件文字 · {current.at.toFixed(1)} 秒</summary>{items.find(x=>x.id===current.id)?.editableFields.filter(f=>!f.kind||f.kind==='text').map(f=><label key={f.path}>{f.label}<input type="text" maxLength={f.maxLength} value={getNestedValue(current.props,f.path)} onFocus={()=>{const v=media();if(v){v.pause();v.currentTime=current.at+2.8}}} onChange={e=>update({...mix,visuals:cards.map(x=>x===current?{...x,props:setNestedValue(x.props,f.path,e.target.value)}:x)})}/></label>)}</details>}
 </details>
 <h3>画面特效 <small>可多选 · 再点取消</small></h3>
 <div className="choices">{['琥珀光尘','电子脉冲','胶片颗粒'].map(n=><button key={n} aria-pressed={particles.includes(n)} onClick={()=>{update({...mix,particles:particles.includes(n)?particles.filter(x=>x!==n):[...particles,n]});if(!particles.includes(n))watch()}}>{particles.includes(n)?'✓':'＋'} {n}</button>)}</div>
 {!!particles.length&&<label>浓度 {mix.strength??55}% <input aria-label="特效浓度" type="range" value={mix.strength??55} onChange={e=>update({...mix,strength:+e.target.value})}/></label>}
 <h3>转场 <small>点一下就播放</small></h3>
 <select aria-label="转场位置" value={at} onChange={e=>place(+e.target.value)}>
 {[[18.289,'探店'],[29.4,'盲盒'],[41.8222,'穿搭'],[57.69,'观众视角'],[66.96,'片尾']].map(([t,n])=><option key={t} value={t}>{Number(t).toFixed(2)} 秒 · {n}</option>)}
 {![18.289,29.4,41.8222,57.69,66.96].includes(at)&&<option value={at}>{at.toFixed(2)} 秒 · 自选位置</option>}
 </select>
 <button className="here" onClick={()=>{const v=media();if(v){v.pause();place(Math.max(.36,Math.min(68.8,v.currentTime)))}}}><Plus size={13}/>用当前播放位置</button>
 <div className="choices">{['甩镜模糊','斜切光刃','立体翻转','胶片漏光'].map(n=><button key={n} aria-pressed={selected?.name===n} onClick={()=>transition(n)}>{n}</button>)}</div>
 <small>每处放一种，间隔不足 0.72 秒会替换。</small>
 {cuts.map(c=><div className="diy-row cut" key={c.at}><button onClick={()=>{place(c.at);watch(c.at-1.15)}}><Play size={13}/>{c.at.toFixed(2)} 秒　{c.name}</button><button aria-label={'移除'+c.name} onClick={()=>remove(c)}><X size={15}/></button></div>)}
 <button className="here" onClick={()=>update({})}>清除 DIY 特效，保留文字和配色</button>
 <button className="here" onClick={library}>查看原站特效示范 ↗</button><a href="./?compare" target="_blank">四色同屏对比 ↗</a>
 </section>
}
