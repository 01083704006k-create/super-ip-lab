import { VaultImage } from '../cinema/material';
import { bump, clipRevealStyle, drop, ease, seg } from '../motion/motionKit';
import { CinemaMasthead, CinemaSheet } from './cinemaSheet';
import { editorialLine, useEditorialShot } from './editorialSurface';

export interface ChecklistItem {
  label: string;
  cue: number;
  contrast?: string;
}

export interface ChecklistRevealCardProps {
  heading?: string;
  mode?: 'checklist' | 'compare';
  stamp?: string;
  items?: ChecklistItem[];
  compare?: boolean;
}

export const defaultChecklistRevealCardProps = {
  heading: '交给 Agent 之前',
  mode: 'checklist' as const,
  stamp: '可以执行',
  items: [
    { label: '写清交付结果', contrast: '只说「帮我弄一下」', cue: .68 },
    { label: '指定允许改动的范围', contrast: '默认什么都能改', cue: 1.42 },
    { label: '约定怎样算验收通过', contrast: '做完再决定标准', cue: 2.16 },
  ],
};

function ProofObject({ src, alt, scale }: { src: string; alt: string; scale: number }) {
  return <VaultImage src={src} alt={alt} style={{
    position: 'absolute', left: '50%', top: '50%', width: 'auto', height: 'auto', maxWidth: '105%', maxHeight: '129%',
    transform: `translate(-50%,-50%) scale(${scale})`, maskComposite: 'intersect',
    maskImage: 'linear-gradient(90deg,transparent,black 12%,black 88%,transparent),linear-gradient(180deg,transparent,black 9%,black 91%,transparent)',
  }} />;
}

function CheckToken({ mark, size }: { mark: number; size: number }) {
  return <div aria-hidden style={{ flex: '0 0 auto', width: size, height: size, padding: 3, borderRadius: '50%',
    background: 'linear-gradient(145deg,#eefff1,#819a8c 45%,#33483f 61%,#c5d7ca 93%)',
    boxShadow: '0 2px 1px #1c342c,0 5px 12px #12392d40', transform: `scale(${.84 + .16 * mark})` }}>
    <svg viewBox="0 0 40 40" style={{ display: 'block', width: '100%', height: '100%', borderRadius: '50%',
      background: 'radial-gradient(ellipse at 30% 18%,#54a48a,#28785e 42%,#174e3f 80%,#143e34)',
      boxShadow: 'inset 0 1px 2px #d5ffe990,inset 0 -2px 4px #07372e' }}>
      <path d="M10 20.5l7 7L31 13" fill="none" stroke="#f5ffef" strokeWidth="3.2" strokeLinecap="round"
        strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - mark} />
    </svg>
  </div>;
}

export function ChecklistRevealCard({
  heading = defaultChecklistRevealCardProps.heading, mode, compare,
  stamp = defaultChecklistRevealCardProps.stamp, items = defaultChecklistRevealCardProps.items,
}: ChecklistRevealCardProps) {
  const steps = [...items].sort((a, b) => a.cue - b.cue).slice(0, 4);
  const contact = Math.max(28, (steps.at(-1)?.cue ?? 0) * 24 + 17);
  // cue 以秒给出。长镜头沿用配音时刻，短章压缩动作区间，给落章留出读图时间。
  const { f, pageWidth, portrait, style, dark, display, mono, ink, muted, assets } =
    useEditorialShot(24 + Math.max(72, Math.ceil(contact + 8)));
  const split = compare ?? (mode === 'compare');
  const focus = seg(f, 11, Math.min(55, contact - 5), ease.camera);
  const seal = drop(f / 24, (contact - 7) / 24, contact / 24, 57);
  const marks = steps.map(item => seg(f, item.cue * 24, item.cue * 24 + 7, ease.process));
  const count = marks.filter(mark => mark === 1).length;
  const line = `color-mix(in srgb,${ink} 24%,transparent)`;
  const glass = `linear-gradient(130deg,color-mix(in srgb,${style.colors.cardBg} 91%,white),${style.colors.canvasBgAlt} 50%,color-mix(in srgb,${style.colors.cardBg} 86%,${muted}))`;
  const surface = { background: glass, border: `1px solid ${line}`, borderRadius: 5,
    boxShadow: `inset 0 1px #fff8,0 3px 0 color-mix(in srgb,${muted} 65%,${style.colors.cardBg}),0 14px 29px ${dark ? '#0007' : '#2d362923'}` };
  const listWidth = portrait ? pageWidth - 49 : pageWidth * .56 - 110;
  const plateWidth = (pageWidth - (portrait ? 79 : 142)) / 2;
  const body = style.typography.bodyFont;
  const jade = dark ? '#88e3bc' : '#286c54';
  const failure = style.semanticScale?.danger.ink11 ?? style.colors.danger;
  const serial = (value: number) => String(value).padStart(2, '0');

  return <CinemaSheet id="checklist-reveal-card">
    <div style={{ flexShrink: 0, ...clipRevealStyle(seg(f, 0, 11, ease.reveal)) }}>
      <CinemaMasthead label={split ? '方式对照' : '开工核验'} index={split ? 'COMPARE / AB' : 'CHECKLIST / VERIFY'} title={heading} />
    </div>
    {split ? <div data-check-mode="compare" style={{ flex: 1, minHeight: 0, display: 'grid',
      padding: portrait ? '33px 17px' : '23px 36px 30px', gap: portrait ? 45 : 70,
      gridTemplateColumns: 'repeat(2,minmax(0,1fr))', perspective: 1540, transformStyle: 'preserve-3d' }}>
      {[false, true].map(after => <article key={String(after)} data-check-side={after ? 'after' : 'before'}
        style={{ ...surface, minWidth: 0, minHeight: 0, display: 'flex', flexDirection: 'column',
          borderColor: after ? jade : line,
          transform: after
            ? `translateZ(${-18 + 49 * focus}px) rotateY(${-9 + 6 * focus}deg) rotateX(${4 - 3 * focus}deg)`
            : `translateZ(${8 - 60 * focus}px) rotateY(${2 + 6 * focus}deg) rotateX(${2 + 3 * focus}deg)`,
          filter: after ? undefined : `brightness(${1 - .16 * focus}) blur(${.35 * focus}px)`,
          boxShadow: after ? `inset 0 1px #fff8,0 3px 0 ${jade},0 21px 41px #182c2630,0 0 22px color-mix(in srgb,${jade} 15%,transparent)` : surface.boxShadow }}>
        <div style={{ height: portrait ? '34%' : '43%', flexShrink: 0, position: 'relative', overflow: 'hidden',
          margin: 6, borderRadius: 3, background: 'radial-gradient(ellipse at 45% 38%,#f4edde,#eee8dc)', border: `1px solid ${line}` }}>
          <ProofObject src={after ? assets.verified : assets.compare} alt={after ? '实物认证盾牌' : '云端与本机模型'} scale={1 + .045 * (after ? focus : 1 - focus)} />
          <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(118deg,#fff2,transparent 37%,transparent 79%,#30281a0d)' }} />
        </div>
        <div style={{ padding: portrait ? '15px 17px 20px' : '14px 29px 26px', minHeight: 0, flex: 1, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: portrait ? 12 : 21, marginBottom: 13 }}>
            <i style={{ font: `italic 860 ${portrait ? 64 : 78}px/.97 ${display}`, letterSpacing: '-.08em', color: after ? jade : muted }}>{after ? 'B' : 'A'}</i>
            <strong style={{ flex: 1, fontSize: editorialLine(after ? '可以验收' : '指令模糊', plateWidth - (portrait ? 142 : 211), portrait ? 38 : 44, body, 780) }}>
              {after ? '可以验收' : '指令模糊'}
            </strong>
            {after && <CheckToken mark={seg(f, 13, 37, ease.travel)} size={portrait ? 47 : 57} />}
          </div>
          <div style={{ flex: 1, display: 'grid', minHeight: 0, gridAutoRows: 'minmax(0,1fr)' }}>
            {steps.map(({ label, contrast }, i) => {
              const text = after ? label : contrast ?? '未说明';
              return <div key={i} style={{ borderTop: `1px solid ${line}`, display: 'flex', gap: 12, alignItems: 'center', minHeight: 0 }}>
                <span style={{ color: muted, font: `550 ${portrait ? 19 : 22}px ${mono}` }}>{serial(i + 1)}</span>
                <span style={{ position: 'relative', width: 'fit-content', lineHeight: 1.28, fontWeight: after ? 720 : 530,
                  fontSize: editorialLine(text, (plateWidth - (portrait ? 87 : 126)) * (portrait ? 1.8 : 1.2), portrait ? 34 : 37, body, after ? 720 : 530),
                  color: after ? ink : muted }}>
                  {text}
                  {!after && <i aria-hidden style={{ position: 'absolute', left: -3, right: -3, top: '52%', height: 2,
                    transformOrigin: 'left center', transform: `rotate(-3deg) scaleX(${marks[i]})`, background: failure }} />}
                </span>
              </div>;
            })}
          </div>
        </div>
      </article>)}
    </div> : <div data-check-mode="checklist" style={{ flex: 1, minHeight: 0, display: 'grid',
      gridTemplateColumns: portrait ? '1fr' : 'minmax(0,44fr) minmax(0,56fr)',
      gridTemplateRows: portrait ? 'minmax(0,47fr) minmax(0,53fr)' : 'minmax(0,1fr)', gap: portrait ? 31 : 53,
      padding: portrait ? '14px 13px' : '20px 18px', perspective: 1540, transformStyle: 'preserve-3d' }}>
      <article data-check-anchor style={{ ...surface, minHeight: 0, minWidth: 0, display: 'grid', padding: 8,
        gridTemplateColumns: portrait ? 'minmax(0,55fr) minmax(0,45fr)' : 'minmax(0,1fr)',
        gridTemplateRows: portrait ? 'minmax(0,1fr)' : 'minmax(0,72fr) minmax(0,28fr)',
        transform: `translateZ(${10 + focus * 15}px) rotateX(${6 - 4 * focus}deg) rotateY(${-7 + focus * 4}deg)`,
        boxShadow: `inset 0 1px #fffa,0 4px 0 ${line},0 21px 39px #17252136` }}>
        <div style={{ position: 'relative', minHeight: 0, overflow: 'hidden', background: 'radial-gradient(ellipse at 45% 38%,#f4edde,#eee8dc)', border: `1px solid ${line}`, borderRadius: 2 }}>
          <ProofObject src={assets.verified} alt="浮雕认证盾牌" scale={.93 + .055 * focus} />
          <div aria-hidden style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 57% 33%,#fff1,transparent 57%,#4b60431d)' }} />
        </div>
        <div style={{ alignSelf: 'center', display: 'flex', flexDirection: portrait ? 'column' : 'row', flexWrap: 'wrap',
          justifyContent: portrait ? 'center' : 'space-between', alignItems: portrait ? 'flex-start' : 'center', gap: 9,
          padding: portrait ? '0 20px' : '0 26px' }}>
          <div style={{ color: jade, font: `650 ${portrait ? 26 : 27}px ${body}` }}>已核验</div>
          <div data-check-progress={count} style={{ display: 'flex', alignItems: 'baseline', gap: 9, lineHeight: 1 }}>
            <b style={{ font: `italic 880 ${portrait ? 109 : 134}px/.95 ${display}`, letterSpacing: '-.08em' }}>{serial(count)}</b>
            <span style={{ font: `550 ${portrait ? 32 : 35}px ${mono}`, color: muted }}>/ {serial(steps.length)}</span>
          </div>
        </div>
      </article>
      <div style={{ padding: portrait ? '0 8px' : '12px 9px', display: 'grid', minHeight: 0,
        alignContent: 'center', gridAutoRows: `minmax(0,${Math.min(portrait ? 118 : 131, (portrait ? 435 : 550) / Math.max(1, steps.length))}px)`,
        gap: portrait ? 15 : 20, perspective: 1460, transformStyle: 'preserve-3d' }}>
        {steps.map(({ label, cue }, i) => {
          const arrival = seg(f, cue * 24 - 5, cue * 24 + 7, ease.travel);
          const recoil = bump(f, cue * 24 + 7, 6);
          const mark = marks[i];
          return <div key={i} style={{ position: 'relative', minWidth: 0, minHeight: 0, transformStyle: 'preserve-3d' }}>
            <div aria-hidden style={{ position: 'absolute', inset: '52% 2% auto', borderBottom: `1px dashed ${line}` }} />
            <div data-check-row={i} data-checked={mark === 1} style={{ ...surface, position: 'absolute', inset: 0,
              ...clipRevealStyle(arrival, 'right'), borderTop: `1px solid ${line}`, display: 'grid',
              gridTemplateColumns: 'auto minmax(0,1fr) auto', alignItems: 'center', gap: portrait ? 17 : 24, padding: portrait ? '10px 25px' : '12px 29px',
              transform: `translate3d(${(1 - arrival) * 46}px,${(1 - arrival) * 26 - recoil * 3}px,${-48 + arrival * (64 + i * 2)}px) rotateX(${(1 - arrival) * -15 + 2}deg) rotateY(${(1 - arrival) * 9 - 1.3}deg)` }}>
              <i aria-hidden style={{ position: 'absolute', left: 4, right: 4, top: 0, height: 2, background: jade,
                transform: `scaleX(${mark})`, transformOrigin: 'left' }} />
              <span style={{ color: muted, font: `italic 700 ${portrait ? 35 : 39}px ${mono}` }}>{serial(i + 1)}</span>
              <b style={{ fontSize: editorialLine(label, listWidth - 190, portrait ? 41 : 43, body, 730), fontWeight: 730 }}>{label}</b>
              <CheckToken size={portrait ? 54 : 59} mark={mark} />
            </div>
          </div>;
        })}
      </div>
    </div>}
    <div style={{ height: portrait ? 76 : 82, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 31, padding: '0 15px' }}>
      <span aria-hidden style={{ flex: 1, height: 1, background: line }} />
      {steps.length > 0 && stamp && <div data-check-seal data-landed={f >= contact + 8} style={{
        ...clipRevealStyle(seg(f, contact - 7, contact - 3, ease.reveal), 'down'), padding: '9px 24px',
        border: '1px solid #928c72', borderRadius: 4, color: '#f4ebc9', fontWeight: 770, letterSpacing: '.055em',
        fontSize: editorialLine(stamp, pageWidth * .48 - 52, portrait ? 31 : 34, body, 770),
        background: 'linear-gradient(128deg,#203e34,#355246 27%,#192c26 55%,#30453b 86%,#263c32)',
        boxShadow: 'inset 0 0 0 3px #20382f,inset 0 0 0 4px #afab88,0 3px 0 #7a795e,0 7px 13px #141c182b',
        transformOrigin: 'center bottom', transform: `translateY(${seal.y + seal.follower * 4}px) rotate(-3deg) scaleY(${1 - seal.squash})`,
      }}>{stamp}</div>}
    </div>
  </CinemaSheet>;
}
