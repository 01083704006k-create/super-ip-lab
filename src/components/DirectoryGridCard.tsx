import { VaultImage } from '../cinema/material';
import { bump, ease, seg } from '../motion/motionKit';
import { nightVault } from '../styles/cinemaStyle';
import { CinemaMasthead, CinemaSheet } from './cinemaSheet';
import { editorialLine, useEditorialShot } from './editorialSurface';

export interface DirectoryItem {
  num: string;
  name: string;
  desc: string;
}

export interface DirectoryGridCardProps {
  heading?: string;
  headingAccent?: string;
  statusPill?: string;
  activeIndex?: number;
  items?: DirectoryItem[];
}

export const defaultDirectoryGridCardProps: Required<DirectoryGridCardProps> = {
  heading: '效率工具必会 · ',
  headingAccent: '8 招完整目录',
  statusPill: '从 01 聊天分支开始',
  activeIndex: 0,
  items: [
    { num: '01', name: '聊天分支', desc: '/fork 开新线不串台' },
    { num: '02', name: '截图提问', desc: 'Ctrl+V 贴图直问方向' },
    { num: '03', name: '计划模式', desc: '先看修改方案与检查点' },
    { num: '04', name: '网页批注', desc: '直接框选错位元素发问' },
    { num: '05', name: '引导和排队', desc: '急事当场改，次要排好队' },
    { num: '06', name: '侧边聊天', desc: '选中一句话追问不打断' },
    { num: '07', name: '项目规则', desc: 'AGENTS.md 固定交付标准' },
    { num: '08', name: '工作树并行', desc: '独立目录多任务不覆盖' },
  ],
};

export function DirectoryGridCard({
  heading = defaultDirectoryGridCardProps.heading, headingAccent = defaultDirectoryGridCardProps.headingAccent,
  statusPill = defaultDirectoryGridCardProps.statusPill, activeIndex = defaultDirectoryGridCardProps.activeIndex,
  items = defaultDirectoryGridCardProps.items,
}: DirectoryGridCardProps) {
  const { f, portrait, pageWidth, dark, paper, ink, muted, accent, assets, mono, display, style } = useEditorialShot();
  const entries = items.slice(0, 8);
  const selected = Math.max(0, Math.min(entries.length - 1, Number.isFinite(activeIndex) ? Math.trunc(activeIndex) : 0));
  const current = entries[selected];
  const focus = seg(f, 23, 66, ease.camera);
  const open = seg(f, 0, 37, ease.travel);
  const heroWidth = portrait ? pageWidth - 42 : (pageWidth - 90) * .50;
  const indexWidth = portrait ? pageWidth - 50 : (pageWidth - 84) * .50;
  const body = style.typography.bodyFont;
  const line = `color-mix(in srgb,${ink} 25%, transparent)`;
  const metal = dark ? '#879092' : '#a49c89';
  const plate = dark ? '#172126' : '#ebe6d9';
  const lensBorder = `color-mix(in srgb, ${accent} 40%, ${metal})`;
  // 手持手机的主体位于原片下方，宽银幕取景时保留完整的机身。
  const heroPosition = assets.hero === nightVault.hero ? '50% 76%' : '50% 52%';

  return <CinemaSheet id="directory-grid-card">
    <CinemaMasthead label={heading} index={statusPill} title={headingAccent} />
    <div style={{ flex: 1, minHeight: 0, display: 'grid', gap: portrait ? 26 : 50, padding: portrait ? '13px 14px 18px' : '22px 18px 28px',
      gridTemplateColumns: portrait ? 'minmax(0,1fr)' : 'minmax(0,1fr) minmax(0,1fr)',
      gridTemplateRows: portrait ? 'minmax(0,.91fr) minmax(0,1.09fr)' : 'minmax(0,1fr)' }}>
      <div style={{ position: 'relative', perspective: 1580, transformStyle: 'preserve-3d', minHeight: 0 }}>
        <div aria-hidden style={{ position: 'absolute', inset: '3% 2% -1% 3%', background: plate, border: `1px solid ${metal}`,
          transform: 'translateZ(-30px) rotateY(4deg) rotateZ(1.15deg)', borderRadius: 5 }} />
        <figure data-directory-focus={current?.num ?? ''} style={{ position: 'absolute', inset: '0 1.3%',
          margin: 0, display: 'flex', flexDirection: 'column', minWidth: 0, minHeight: 0, borderRadius: 5, padding: 8,
          transform: `rotateX(${5 - open * 4}deg) rotateY(${-7 + open * 5.6}deg) translateZ(${focus * 13}px)`,
          border: `1px solid ${lensBorder}`, background: `linear-gradient(138deg,${style.colors.cardBg} 2%,${plate} 47%,${style.colors.cardBg})`,
          boxShadow: `inset 0 1px 1px #fffc, 0 3px 2px #0003, 0 19px 32px -14px #0006, 0 40px 66px -31px #0007` }}>
          <div style={{ flex: 1, overflow: 'hidden', minHeight: 0, position: 'relative', border: `1px solid ${line}` }}>
            <VaultImage src={assets.hero} alt="立体工作台" style={{ objectPosition: heroPosition,
              transform: `scale(${1.055 - open * .035}) translateX(${(1 - focus) * 1.4}%)` }} />
            <div aria-hidden style={{ position: 'absolute', inset: 0,
              boxShadow: 'inset 0 0 36px #1b130c1c', background: 'linear-gradient(130deg,#ffffff12,transparent 38%,transparent 72%,#22190c10)' }} />
          </div>
          <figcaption style={{ display: 'grid', gridTemplateColumns: portrait ? '27% minmax(0,1fr)' : '34% minmax(0,1fr)',
            alignItems: 'center', gap: portrait ? 13 : 20, padding: portrait ? '9px 20px 12px' : '22px 22px 23px' }}>
            <b style={{ color: ink, fontFamily: display, fontVariantNumeric: 'tabular-nums', lineHeight: 1.02, fontStyle: 'italic',
              fontWeight: 900, letterSpacing: '-.075em', fontSize: editorialLine(current?.num ?? '—', heroWidth * .27, portrait ? 112 : 164, display, 900) }}>
              {current?.num ?? '—'}
            </b>
            {current && <div style={{ minWidth: 0, borderLeft: `1px solid ${line}`, paddingLeft: portrait ? 16 : 24 }}>
              <strong style={{ display: 'block', fontFamily: display, lineHeight: 1.23, letterSpacing: '-.045em',
                fontSize: editorialLine(current.name, heroWidth * .56, portrait ? 53 : 58, display, 850), fontWeight: 850 }}>{current.name}</strong>
              <span style={{ display: 'block', color: muted, marginTop: 6, lineHeight: 1.25,
                fontSize: editorialLine(current.desc, heroWidth * .54, portrait ? 27 : 29, body, 550) }}>{current.desc}</span>
            </div>}
          </figcaption>
        </figure>
      </div>
      <ol aria-label="章节索引" style={{ display: 'grid', listStyle: 'none', margin: 0, padding: '2px 10px',
        gap: portrait ? 6 : 7, minHeight: 0, gridAutoRows: 'minmax(0,1fr)', alignSelf: 'center', width: '100%',
        height: '100%', maxHeight: entries.length * (portrait ? 93 : 104) }}>
        {entries.map((item, i) => {
          const active = i === selected;
          const start = 1 + i * 3;
          const arrival = seg(f, start, start + 23, ease.travel);
          const recoil = bump(f, start + 20, 8);
          const depth = active ? 22 * focus : -15 - Math.min(4, Math.abs(i - selected)) * 3;
          return <li key={i} aria-current={active ? 'step' : undefined} style={{ perspective: 1550, transformStyle: 'preserve-3d', minHeight: 0 }}>
            <div style={{ position: 'relative', height: '100%', display: 'grid', gridTemplateColumns: '10% minmax(0,.86fr) minmax(0,1.14fr)',
              alignItems: 'center', gap: portrait ? 16 : 17, padding: '0 20px', borderRadius: 3, border: `1px solid ${active ? lensBorder : line}`,
              background: active
                ? `linear-gradient(100deg,color-mix(in srgb,${accent} 11%,${paper}),${style.colors.cardBg} 72%)`
                : `linear-gradient(120deg,color-mix(in srgb,${paper} 90%,${metal}),${style.colors.cardBg} 75%)`,
              boxShadow: active ? 'inset 0 1px 1px #fff7, 0 8px 17px -7px #0005' : 'inset 0 1px 1px #fff5, 0 4px 10px -7px #0005',
              filter: `brightness(${active ? 1 : 1 - focus * (dark ? .09 : .045)})`,
              transform: `translate3d(${(1 - arrival) * -34}px,${(1 - arrival) * 17 - recoil * 2}px,${depth - (1 - arrival) * 85}px) rotateX(${(1 - arrival) * 16}deg) rotateY(${(active ? -1 : 2.6) * focus}deg)` }}>
              {active && <i aria-hidden style={{ position: 'absolute', left: 0, insetBlock: '17%', width: 4, background: accent,
                transform: `scaleY(${focus})`, boxShadow: `0 0 9px color-mix(in srgb,${accent} 33%,transparent)` }} />}
              <b style={{ color: active ? ink : muted, font: `italic 750 ${editorialLine(item.num, indexWidth * .073, 34, mono, 750)}px ${mono}` }}>{item.num}</b>
              <b style={{ fontFamily: body, color: ink, fontWeight: active ? 780 : 640,
                fontSize: editorialLine(item.name, indexWidth * .30, portrait ? 34 : 38, body, 720), whiteSpace: 'nowrap' }}>{item.name}</b>
              <span style={{ color: muted, fontSize: editorialLine(item.desc, indexWidth * .395, portrait ? 27 : 28, body, 550),
                whiteSpace: 'nowrap', textAlign: 'right' }}>{item.desc}</span>
            </div>
          </li>;
        })}
      </ol>
    </div>
  </CinemaSheet>;
}
