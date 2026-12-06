import {fontCSS,fontUrl,dataURL} from './Fonts';
import type {Mix} from './Diy';
import assets from '../../registry/assets.json';
const mixFor=(p:Record<string,unknown>)=>({...p.mix as Mix,skin:p.styleId});
async function offline(p:Record<string,unknown>){
 const mix=mixFor(p),files:Record<number,string>={},licenses:Record<number,string>={};
 await Promise.all([...new Set(Object.values(mix.fonts||{}))].filter(i=>i<12).map(async i=>{
  files[i]=await dataURL(fontUrl(i));licenses[i]=await (await fetch(fontUrl(i,'txt'))).text()
 }));
 let js='';
 if(mix.visuals?.length){
  const images=Object.fromEntries(await Promise.all(assets.map(async a=>[a.path.split('/').pop(),await dataURL('./'+a.path)])));
  const res=await fetch('./lan-visual.js');if(!res.ok)throw Error();
  js='window.__lanImages='+JSON.stringify(images)+';window.__lanCode='+JSON.stringify(await res.text())+';';
 }
 return '<style>'+fontCSS(mix,files)+'</style><script type="application/json" id="font-licenses">'+JSON.stringify(licenses).replaceAll('<','\\u003c')+'</script><script>'+js.replaceAll('<','\\u003c')+'</script>'
}
import diyScript from './diy-runtime.js?raw';
import hintScript from './insight.js?raw';
export function initHint(d:Document){
 if(d.getElementById('interview-hint'))return;
 const script=d.createElement('script');script.textContent=hintScript;d.body.append(script);
}
import interview from './interview.css?raw';
import {useState} from 'react';
import type {CatalogItem} from './catalog';
import {langeWarmPaperTokens,type VideoAspect} from '../styles';
export const master='./gold/全程换色母版.html';
export const goldStyle={...langeWarmPaperTokens,id:'lange-gold',name:'暖金原版',colors:{...langeWarmPaperTokens.colors,canvasBg:'#16120F',canvasBgAlt:'#16120F',cardBg:'#342D25',inkPrimary:'#FFFFFF',accent:'#E8C37F',accentSoft:'#FBF6ED'}};
export const goldItem:CatalogItem={
 id:'lange-warm-gold',kind:'template',name:'蓝哥暖金口播',shortLabel:'暖金口播',forms:['直播切片'],topics:['口播观点金句','直播切片'],
 summary:'暖金口播 · 纯白双标题',fps:45,durationInFrames:2991,entryPath:'public/gold/全程换色母版.html',
 component:()=>null,defaultProps:{title:'如何找到好选题',subtitle:'从观众的好奇心开始',name:'创作者',role:'视频创作',proof:'SUPER IP LAB',shade:100},editableFields:[{path:'title',label:'主标题',maxLength:14},{path:'subtitle',label:'副标题',maxLength:24},{path:'name',label:'名片姓名',maxLength:10},{path:'role',label:'名片身份',maxLength:22},{path:'proof',label:'名片履历',maxLength:26}],styleEdition:'editorial',
 motionTaxonomy:{component:'真人口播',trigger:'原声节拍',scenario:'直播切片'},visualJobs:['保留双标题、名片、动态字幕、玻璃卡片及片尾。'],layoutFamily:'warm-gold',requiredMedia:'optional-video',antiPatterns:[]};
export const storageKey='lange-packaging';
export function readPackage():Record<string,unknown>{
 const defaults=goldItem.defaultProps;
 try{
   const old=JSON.parse(localStorage.getItem('lange-titles')||'[]');
   return {...defaults,title:old?.[0]??defaults.title,subtitle:old?.[1]??defaults.subtitle,...JSON.parse(localStorage.getItem(storageKey)||'{}')};
 }catch{return {...defaults}}
}
const selectors={title:'#main-title',subtitle:'#topic',name:'#nameplate .name',role:'#nameplate .role',proof:'#nameplate .proof'};
export function packagingCSS(props:Record<string,unknown>){
 const opacity=Math.min(100,Math.max(0,Number(props.shade??100)))/100;
 const fit=['name','role','proof'].map(key=>{
   const len=Array.from(String(props[key])).length;
   if(len<=(key==='name'?5:14))return '';
   return `#nameplate .${key}{font-size:${350/len}px!important;white-space:nowrap}`;
 }).join('');
 return fitTitle(String(props.title),String(props.subtitle))+fit+(opacity===1?'':`#look-layer{opacity:${opacity}}#opening-shade{filter:opacity(${opacity})}`);
}
export function applyPackage(d:Document,props:Record<string,unknown>){
 if(!d.getElementById('diy-layer')){
   const script=d.createElement('script');script.textContent=diyScript;d.body.appendChild(script)
 }
 d.dispatchEvent(new CustomEvent('diy',{detail:mixFor(props)}));
 for(const [key,selector] of Object.entries(selectors)){
   const node=d.querySelector(selector);if(node)node.textContent=String(props[key]??'');
 }
 const css=d.getElementById('packaging-css')||d.createElement('style');
 css.id='packaging-css';css.textContent=packagingCSS(props)+fontCSS(mixFor(props));d.head.appendChild(css);
}
export function version(edit:boolean):CatalogItem{
 const starts=edit?[0,18.289,29.4,41.823,57.69]:[0,17.8,28.6,40.7,55.8];
 return {...goldItem,durationInFrames:edit?3113:2991,chapters:['账号起步','探店案例','美食盲盒','穿搭案例','观众视角'].map((label,i)=>({label,frame:Math.round(starts[i]*45)}))};
}
export function brandTone(id:string){
 return ({'lange-warm-paper':'#FFB47E','nordic-mist-blue':'#96D5FF','crisp-violet':'#CEB5FF','obsidian-glass':'#6EE4F2'} as Record<string,string>)[id]??'#F6DCA6';
}
export function fitTitle(title:string,subtitle:string){
 return `:root{--fit-main:${Math.min(92,925/Math.max(1,Array.from(title).length))}px;--fit-sub:${Math.min(48,890/Math.max(1,Array.from(subtitle).length))}px}`;
}
export function skin(id:string,aspect:VideoAspect,embedded:boolean,interviewLayout=true){
 const tone=brandTone(id);
 const theme=id===goldStyle.id?'':`
 :root{--brand-tone:${tone};--line:var(--brand-tone);--gold:var(--brand-tone)}
 #nameplate .brand-code,#nameplate .name,#micro,#structure small,#steps b.lit,.pip-card::after{color:var(--brand-tone)!important}
 #nameplate .name::after,.caption .accent::after{background:linear-gradient(90deg,transparent,var(--brand-tone) 42%,var(--brand-tone))!important}
 #nameplate .role,#nameplate .proof{color:color-mix(in srgb,var(--brand-tone) 20%,white)!important}
 .caption .accent{color:color-mix(in srgb,var(--brand-tone) calc(var(--u,0) * 100%),var(--ivory))!important}
 #steps b.lit:before{background:var(--brand-tone)}
 `;
 return (interviewLayout?interview:'')+theme+`#main-title{font-size:min(92px,var(--fit-main,92px))}#topic{font-size:min(48px,var(--fit-sub,48px))}`+
 (embedded?'body,html{background:transparent!important;margin:0!important;overflow:hidden}#bar,#status{display:none!important}#viewport{width:min(100vw,56.25dvh)!important;box-shadow:none!important}':
 aspect==='landscape'?`#viewport{width:min(31.640625vw,calc((100dvh - 70px)*.5625))!important}`:'');
}
export function GoldFiles({props,aspect}:{props:Record<string,unknown>,aspect:VideoAspect}){
 const [error,setError]=useState(false);
 async function save(){
 try{
 const r=await fetch(master);if(!r.ok)throw Error();
 const escape=(v:unknown)=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const extra=await offline(props);
 const html=(await r.text()).replace(/(<(?:h1|div) [^>]*id="(main-title|topic)"[^>]*>)[^<]*/g,(_,start,id)=>start+escape(props[id==='topic'?'subtitle':'title']))
 .replace(/(<div [^>]*class="(name|role|proof)"[^>]*>)[^<]*/g,(_,start,key)=>start+escape(props[key])).replace('</head>',()=>'<style>'+skin(String(props.styleId),aspect,false,props.layout==='daodao')+packagingCSS(props)+'</style></head>').replace('</body>',()=>extra+'<script type="application/json" id="diy-data">'+JSON.stringify(mixFor(props)).replaceAll('<','\\u003c')+'</script><script>'+diyScript+'</script>'+(props.layout==='daodao'?'<script>'+hintScript+'</script>':'')+'</body>');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download=(props.layout==='daodao'?'蓝哥访谈版-':'蓝哥暖金口播-')+(props.subtitle||'母版')+'.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);setError(false)
 }catch{setError(true)}
 }
 return <div className="vsk-field-list"><small className="gold-note">另存 HTML 会带上当前 DIY 效果。下载示例 MP4 仍是原片。</small><button className="vsk-btn-secondary" onClick={save}>另存当前母版 HTML</button>{error&&'保存失败，请重试'}<div className="vsk-prompt-actions"><a className="vsk-btn-secondary" href="./gold/clean.mp4" download>下载示例 MP4</a><a className="vsk-btn-secondary" href="./gold/新版说明.txt" target="_blank">复用说明</a></div></div>
}
