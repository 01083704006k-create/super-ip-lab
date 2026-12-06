import {Diy,type Mix} from './Diy';
import { readPackage,storageKey,goldItem, goldStyle, version as goldVersion } from './Gold';
import { useEffect, useMemo, useState } from 'react';
import {  Blocks, ChevronDown, Clapperboard, Film, Images, Layers, Moon, SlidersHorizontal, Sparkles, Sun } from 'lucide-react';
import { version } from '../../package.json';
import assetManifest from '../../registry/assets.json';
import type { AssetMeta } from '../../registry/schema';
import { VIDEO_STYLES, getVideoStyle, type VideoAspect } from '../styles';
import { ALL_TOPIC_FILTERS, SHOWCASE_CATALOG, setNestedValue, type CatalogKind } from './catalog';
import { PreviewPlayerPanel } from './components/PreviewPlayerPanel';
import { InspectorPanel } from './components/InspectorPanel';
import { AssetGallery } from './components/AssetGallery';
import { resolveVaultAsset } from '../cinema/vault';

const groups = [
  { id: 'all', label: '全部', Icon: Layers }, { id: 'template', label: '整片样片', Icon: Clapperboard },
  { id: 'component', label: '视觉组件', Icon: Blocks }, { id: 'fx', label: '特效转场', Icon: Sparkles },
  { id: 'asset', label: '素材沉淀库', Icon: Images },
] as const;
type Filter = (typeof groups)[number]['id'];
const firstFilm = 'parallax-wall-hero';
const library = [goldItem, ...SHOWCASE_CATALOG].sort((a, b) => Number(b.id === firstFilm) - Number(a.id === firstFilm));
const styleGroups = [
  { label: '浅色画风', styles: VIDEO_STYLES.filter(s => s.surfaceMode === 'light') },
  { label: '深色画风', styles: VIDEO_STYLES.filter(s => s.surfaceMode === 'dark') },
];
// 构建注册表时已校验素材清单。展示台复用同一份清单，整片 Props 和色阶只随源码加载一次。
const featured = ['cinema-skyscrapers-upward', 'cinema-aerial-metropolis', 'cinema-glacier-mirror-red', 'cinema-skybridge-horizon', 'cinema-iceland-lighthouse', 'cinema-desert-monolith'];
const assets = [...(assetManifest as AssetMeta[])].sort((a, b) => {
  const ai = featured.indexOf(a.id), bi = featured.indexOf(b.id);
  if (ai !== -1 || bi !== -1) return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
  return Number(b.id.startsWith('cinema-')) - Number(a.id.startsWith('cinema-'));
});
const topics = [...new Set([...ALL_TOPIC_FILTERS, ...library.flatMap(entry => entry.topics), ...assets.flatMap(entry => entry.topics)])];
const counts = {
  all: library.length + assets.length, asset: assets.length,
  template: library.filter(entry => entry.kind === 'template').length,
  component: library.filter(entry => entry.kind === 'component').length,
  fx: library.filter(entry => entry.kind === 'fx').length,
};

export function App() {
  const [selectedStyle, setStyleId] = useState<string>();
  const [studioTheme, setStudioTheme] = useState<'light' | 'dark'>('light');
  const [filter, setFilter] = useState<Filter>('all');
  const [topic, setTopic] = useState('全部题材');
  const [itemId, setItemId] = useState<string>(goldItem.id);
  const [assetId, setAssetId] = useState<string>();
  const [normalAspect, setNormalAspect] = useState<VideoAspect>('landscape');
  const [safe, setSafe] = useState(false);
  const [focus,setFocus]=useState(new URLSearchParams(location.search).has('review'));
  const [edits,setEdits]=useState<Record<string,Record<string,unknown>>>(()=>({[goldItem.id]:readPackage()}));
  const saved=edits[goldItem.id]??goldItem.defaultProps;
  useEffect(()=>{localStorage.setItem(storageKey,JSON.stringify(saved))},[saved]);
  function review(active:boolean){
    setFocus(active);
    if(active){setFilter('all');setAssetId(undefined);setTopic('全部题材');setItemId(goldItem.id);setEdit(true)}
    const url=new URL(location.href);if(active)url.searchParams.set('review','1');else url.searchParams.delete('review');history.replaceState(null,'',url);
    requestAnimationFrame(()=>{document.querySelectorAll('.vsk-viewing-room,.vsk-inspector').forEach(e=>e.scrollTop=0);window.scrollTo(0,0)});
  }
  const [diy,showDiy]=useState(new URLSearchParams(location.search).has('diy'));
  function openDiy(value:boolean){
    review(false);showDiy(value);
    setFilter('all');setAssetId(undefined);setTopic('全部题材');setItemId(goldItem.id);setEdit(true);
    const url=new URL(location.href);if(value)url.searchParams.set('diy','1');else url.searchParams.delete('diy');history.replaceState(null,'',url);
  }
  const gold=itemId===goldItem.id;
  const [edit,setEdit]=useState(true);
  const [interview,setInterview]=useState(localStorage.getItem("lan-layout")!=="original");
  const [goldAspect,setGoldAspect]=useState<VideoAspect>('portrait');
  const [goldSkin,setGoldSkin]=useState(new URLSearchParams(location.search).get('preview')==='blue'?'nordic-mist-blue':localStorage.getItem('lan-skin')||goldStyle.id);
  useEffect(()=>{localStorage.setItem('lan-layout',interview?'daodao':'original');localStorage.setItem('lan-skin',goldSkin)},[interview,goldSkin]);
  const snapshot={saved,goldSkin,interview};
  const [past,setPast]=useState<typeof snapshot[]>([]),[future,setFuture]=useState<typeof snapshot[]>([]);
  function remember(){setPast(prev=>[...prev.slice(-99),snapshot]);setFuture([])}
  function restore(back:boolean){
    const stack=back?past:future;const prev=stack[stack.length-1];if(!prev)return;
    (back?setPast:setFuture)(stack.slice(0,-1));
    (back?setFuture:setPast)(entries=>[...entries,snapshot]);
    setGoldSkin(prev.goldSkin);setInterview(prev.interview);setEdits(all=>({...all,[goldItem.id]:prev.saved}));
  }
  const aspect=gold?goldAspect:normalAspect;
  const setAspect=gold?setGoldAspect:setNormalAspect;
  const item=useMemo(()=>gold?goldVersion(edit):library.find(entry=>entry.id===itemId)!,[gold,edit,itemId]);
  const styleId=gold?(edit?goldSkin:goldStyle.id):selectedStyle??(item.id==='software-tutorial'?String(item.defaultProps.styleId):'nordic-mist-blue');
  const style=styleId===goldStyle.id?goldStyle:getVideoStyle(styleId,item.styleEdition);
  function changeStyle(id:string){if(gold){remember();setGoldSkin(id);setEdit(true)}else setStyleId(id)}
    const matches = (topics: string[]) => topic === '全部题材' || topics.includes(topic);
  const displayed = library.filter(entry => (filter === 'all' || entry.kind === filter) && matches(entry.topics));
  const visibleAssets = useMemo(() => assets.filter(entry => topic === '全部题材' || entry.topics.includes(topic)), [topic]);
  const inputProps = useMemo(() => ({ ...(edits[itemId] ?? item.defaultProps), styleId, ...(gold?{layout:interview?'daodao':'original'}:{}) }), [edits, itemId, item, styleId,gold,interview]);
  function chooseFilter(next: Filter) {
    if(next==='fx'&&gold&&filter!=='asset'){openDiy(true);return}
    setFilter(next);
    setAssetId(undefined);
    if (next !== 'asset' && ((next !== 'all' && item.kind !== next) || !matches(item.topics))) {
      const first = library.find(entry => (next === 'all' || entry.kind === next) && matches(entry.topics));
      if (first) setItemId(first.id);
    }
  }
  function selectTopic(next: string) {
    setTopic(next);
    const options = library.filter(entry => (filter === 'all' || entry.kind === filter) && (next === '全部题材' || entry.topics.includes(next)));
    if (options.length && !options.some(entry => entry.id === itemId)) setItemId(options[0].id);
  }
  function railGroup(kind: CatalogKind, label: string) {
    const entries = displayed.filter(entry => entry.kind === kind);
    if (!entries.length) return null;
    return <section className="vsk-nav-group" key={kind}><h3 className="vsk-nav-group-label">{label}<span>{entries.length.toString().padStart(2, '0')}</span></h3>
      {entries.map(entry => <button key={entry.id} className={'vsk-nav-item ' + (entry.id === itemId ? 'active' : '')}
        aria-label={entry.name + ' ' + entry.id} aria-current={entry.id === itemId ? 'true' : undefined} onClick={() => setItemId(entry.id)}>
        <div><strong>{entry.name}</strong><span>{entry.id}</span></div>
        <small>{Number((entry.durationInFrames / entry.fps).toFixed(1))}s</small>
      </button>)}
    </section>;
  }
  return <div className={'vsk-shell'+(focus?' review-mode':diy?' diy-mode':'')} data-studio-theme={focus?'dark':studioTheme}>
    <header className="vsk-topbar">{focus&&<button onClick={()=>openDiy(true)}>蓝哥 DIY</button>}<button hidden={!focus} onClick={()=>review(false)}>← 返回大工作台</button>
      <div className="vsk-brand"><span className="vsk-brand-mark"><img src="./super-ip-lab.svg" width="36" height="36" alt=""/></span>
        <div className="vsk-brand-copy"><h1>SUPER IP LAB</h1><span>蓝哥 · 视频工作台</span></div></div>
      <div className="vsk-status-pill">v{version.split('.')[0]} 蓝哥版 · {VIDEO_STYLES.length} 画风 / {counts.template} 模板 / {counts.component} 组件 / {counts.fx} 特效 / {counts.asset} 素材</div>
      <button className="vsk-theme-switch" type="button" aria-label="切换审片台明暗" aria-pressed={studioTheme === 'dark'}
        title={studioTheme === 'light' ? '切换到深色影院' : '切换到浅灰工作台'}
        onClick={() => setStudioTheme(studioTheme === 'light' ? 'dark' : 'light')}>
        {studioTheme === 'light' ? <Sun size={15} /> : <Moon size={15} />}
        {studioTheme === 'light' ? '浅灰工作台' : '深色影院'}
      </button>
      <label className="vsk-style-picker"><SlidersHorizontal size={14} /><span>当前画风</span>
        <select aria-label="切换视频风格皮肤" value={styleId} onChange={e=>changeStyle(e.target.value)}>
          {gold && <option value={goldStyle.id}>暖金原版</option>}
          {styleGroups.map(group => <optgroup key={group.label} label={group.label}>
            {group.styles.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </optgroup>)}
        </select><ChevronDown size={13} /></label>
    </header>
    <div className="vsk-workbench">
      <aside className="vsk-rail" aria-label="镜头与素材目录">
        {diy?<Diy edits={edits} mix={(saved.mix??{}) as Mix}
         update={mix=>{setEdit(true);remember();setEdits(all=>({...all,[goldItem.id]:{...saved,mix}}))}}
         undo={past.length?()=>restore(true):undefined} redo={future.length?()=>restore(false):undefined} library={()=>{openDiy(false);setFilter("fx");setItemId("fx-cinematic-transitions")}} exit={()=>openDiy(false)}/>:<>
        <nav className="lan-nav" aria-label="蓝哥视频">
          <button type="button" onClick={()=>{
            setFilter('all');setAssetId(undefined);setTopic('全部题材');setItemId(goldItem.id);setEdit(true);
            requestAnimationFrame(()=>{
              document.querySelectorAll('.vsk-viewing-room,.vsk-rail-scroll,.vsk-inspector').forEach(el=>el.scrollTop=0);
              if(window.innerWidth<=620) document.querySelector('.vsk-viewing-room')?.scrollIntoView({block:'start'});
            });
          }}><Clapperboard size={16}/>蓝哥工作台</button>
          <button type="button" onClick={()=>openDiy(true)}>蓝哥 DIY · 即时预览</button>
          <button type="button" className="review-link" onClick={()=>review(true)}>访谈包装审片</button>
          <a href="./?compare">四色同屏对比 ↗</a>
        </nav>
        <div className="section-kicker">LIBRARY</div>
        <div className="vsk-kind-tabs" role="tablist" aria-label="分类">{groups.map(({ id, label, Icon }) =>
          <button role="tab" aria-selected={filter === id} className={filter === id ? 'active' : ''} key={id} onClick={() => chooseFilter(id)}>
            <Icon size={15} strokeWidth={1.6} /><span>{label}</span><small>{counts[id]}</small>
          </button>)}</div>
        <label className="vsk-topic-select"><span>题材筛选</span><select value={topic} onChange={e => selectTopic(e.target.value)}>
          {topics.map(t => <option key={t}>{t}</option>)}</select></label>
        <div className="vsk-rail-scroll">
          {railGroup('template', '整片样片')}{railGroup('fx', '特效转场')}{railGroup('component', '视觉组件')}
          {(filter === 'all' || filter === 'asset') && !!visibleAssets.length && <section className="vsk-nav-group"><h3 className="vsk-nav-group-label">素材沉淀库<span>{visibleAssets.length}</span></h3>
            {visibleAssets.map(a => <button className="vsk-asset-link" key={a.id} onClick={() => { setFilter('asset'); setAssetId(a.id); }}>
              <img src={resolveVaultAsset(a.path)} alt="" />{a.name}</button>)}</section>}
          {!displayed.length && (filter !== 'asset' && filter !== 'all' || !visibleAssets.length) && <p className="vsk-empty-rail">这个题材还没有条目。</p>}
        </div></>}
      </aside>
      {filter === 'asset' || (filter === 'all' && !displayed.length && visibleAssets.length > 0)
        ? <AssetGallery items={visibleAssets} initialId={assetId} onDismiss={() => setAssetId(undefined)} /> :
        displayed.length ? <>
          <main className="vsk-viewing-room">
            <div className="style-shelf" role="group" aria-label="画风色卡"><div className="section-kicker">COLOR PROFILES</div>
              {styleGroups.map(group => <div key={group.label} className="style-shelf-row" role="group" aria-label={group.label}>
                <span className="style-shelf-label">{group.label} · {group.styles.length+(gold&&group.label==='深色画风'?1:0)}</span>
                <div className="style-shelf-chips">{group.styles.map(s =>
                  <button key={s.id} aria-pressed={styleId === s.id} onClick={() => changeStyle(s.id)}>
                    <i aria-hidden="true" style={{background: 'linear-gradient(115deg,' + s.colors.canvasBg + ' 0 36%, ' + s.colors.accent + ' 36% 69%, ' + s.colors.paletteTags[1] + ' 69%)'}} />{s.name}
                  </button>)}{gold && group.label==='深色画风' && <button aria-pressed={styleId===goldStyle.id} onClick={()=>changeStyle(goldStyle.id)}><i style={{background:'linear-gradient(115deg,#16120F 36%,#E8C37F 36% 69%,#FFF 69%)'}}/>暖金原版</button>}</div>
              </div>)}
            </div>
            {gold&&<div className="vsk-segmented" style={{width:'fit-content',marginTop:8}}>{['访谈版','蓝哥原版排版'].map((label,n)=><button key={label} className={edit&&interview===!n?'active':''} onClick={()=>{remember();setInterview(!n);setEdit(true)}}>{label}</button>)}</div>}
            {item.kind==="component"&&<button className="vsk-btn-secondary" onClick={()=>{remember();const mix=(saved.mix??{}) as Mix;const visuals=[...(mix.visuals??[]).filter(c=>c.at>=4),{at:0,duration:4,id:item.id,props:inputProps}];setEdits(all=>({...all,[goldItem.id]:{...saved,mix:{...mix,visuals}}}));openDiy(true)}}>应用到蓝哥视频开头 · 替换前 4 秒组件</button>}
            <PreviewPlayerPanel key={itemId} editing={edit} setEditing={setEdit} item={item} inputProps={inputProps} aspect={aspect} onAspectChange={setAspect}
              showSafeZone={safe} onToggleSafeZone={() => setSafe(value => !value)} />
          </main>
          <InspectorPanel key={itemId} style={style} item={item} aspect={aspect} inputProps={inputProps}
            onChangeProp={(path, value) => {if(gold){remember();setEdit(true)}setEdits(prev => ({ ...prev, [itemId]: setNestedValue(prev[itemId] ?? item.defaultProps, path, value) }))}}
            onResetProps={() => {if(gold){remember();setEdit(true)}setEdits(prev => { const next = { ...prev }; delete next[itemId]; return next; })}} />
        </> : <main className="vsk-no-matches"><Film size={28} /><p>当前筛选没有可预览的镜头。</p>
          <button onClick={() => selectTopic('全部题材')}>查看全部题材</button></main>}
    </div>
  </div>;
}
