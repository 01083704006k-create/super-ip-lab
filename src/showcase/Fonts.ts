import type {Mix} from './Diy';
export const fonts=[
 ['思源黑体','notosanssc',800],['思源宋体','notoserifsc',700],['站酷庆科黄油体','zcoolqingkehuangyou'],['站酷小薇','zcoolxiaowei'],['站酷快乐','zcoolkuaile'],['霞鹜文楷','wenkai'],['霞鹜漫黑','marker'],['霞鹜亮体斜体','bright'],['马善政毛笔','mashanzheng'],['龙藏体','longcang'],['刘建毛草','liujianmaocao'],['志莽行书','zhimangxing'],
 ['苹方','PingFangSC-Semibold'],['华文圆体','STYuanti-SC-Bold'],['华文楷体','STKaitiSC-Black'],['华文隶变','STLibianSC-Regular'],['华文行楷','STXingkaiSC-Bold'],['华文报隶','STBaoliSC-Regular'],['翩翩体','HanziPenSC-W5'],['手札体','HannotateSC-W7']
] as const;
export const targets={'主标题':'#main-title','副标题':'#topic','名片姓名':'#nameplate .name','口播字幕':'.caption,.caption .accent'};
export const fontUrl=(i:number,ext='ttf')=>new URL('./fonts/'+fonts[i][1]+'.'+ext,location.href).href;
export function face(i:number,url?:string){
 return '@font-face{font-family:Lan'+i+';src:'+(i<12?'url("'+(url||fontUrl(i))+'")':'local("'+fonts[i][1]+'")')+';font-weight:'+(fonts[i][2]??400)+';font-display:swap}'
}
export function fontCSS(mix:Mix,files:Record<number,string>={}){
 return Object.entries(targets).map(([name,selector])=>{
 const i=mix?.fonts?.[name];if(i===undefined||!fonts[i])return '';
 return face(i,files[i])+selector+'{font-family:Lan'+i+',"PingFang SC",sans-serif!important;font-weight:'+(fonts[i][2]??400)+'!important}'
 }).join('')
}
export async function dataURL(url:string):Promise<string>{
 const r=await fetch(url);if(!r.ok)throw Error(url);
 const blob=await r.blob();return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve(String(reader.result));reader.readAsDataURL(blob)})
}
