import { VaultImage } from '../cinema/material';
import { bump, clipRevealStyle, ease, seg } from '../motion/motionKit';
import { CinemaMasthead, CinemaSheet, StillWave } from './cinemaSheet';
import { editorialLine, useEditorialShot } from './editorialSurface';

export interface EndingCtaCardProps {
  badgeText?: string;
  headlineLine1?: string;
  headlineAccent?: string;
  actionButtonText?: string;
  commentKeyword?: string;
  deliveryNote?: string;
  docChecklist?: string[];
  checklist?: string[];
}

export const defaultEndingCtaCardProps = {
  badgeText: '制作手记 · 终章',
  headlineLine1: '从选题到交付',
  headlineAccent: '一份制作手册。',
  actionButtonText: '在评论区留言',
  commentKeyword: '文档',
  deliveryNote: '领取完整流程与速查卡',
  docChecklist: ['选题与口播模板', '分镜与配乐基准', '成片质检速查卡'],
} satisfies EndingCtaCardProps;

export function EndingCtaCard({
  badgeText = defaultEndingCtaCardProps.badgeText, headlineLine1 = defaultEndingCtaCardProps.headlineLine1,
  headlineAccent = defaultEndingCtaCardProps.headlineAccent, actionButtonText = defaultEndingCtaCardProps.actionButtonText,
  commentKeyword = defaultEndingCtaCardProps.commentKeyword, deliveryNote = defaultEndingCtaCardProps.deliveryNote,
  checklist, docChecklist = defaultEndingCtaCardProps.docChecklist,
}: EndingCtaCardProps) {
  const { f, portrait, pageWidth, dark, ink, muted, accent, display, mono, assets, style } = useEditorialShot();
  const entries = checklist ?? docChecklist;
  const spread = seg(f, 3, 51, ease.camera);
  const lift = seg(f, 12, 45, ease.travel);
  const settle = bump(f, 43, 10);
  const glint = seg(f, 43, 66, ease.travel);
  const bodyFont = style.typography.bodyFont;
  const accentInk = style.semanticScale?.accent.ink11 ?? accent;
  const copyWidth = portrait ? pageWidth : (pageWidth - 58) * .46;
  const stageWidth = portrait ? pageWidth : pageWidth - copyWidth - 58;
  const fileWidth = stageWidth * .72;
  const edge = `color-mix(in srgb,${ink} 28%,transparent)`;
  const foil = `linear-gradient(130deg,color-mix(in srgb,${style.colors.cardBg} 88%,white),${style.colors.canvasBgAlt} 41%,color-mix(in srgb,${style.colors.cardBg} 88%,${muted}))`;
  const columns = entries.length > 5 ? 2 : 1;

  return <CinemaSheet id="ending-cta-card">
    <CinemaMasthead label={badgeText} index="ARCHIVE / CTA" />
    <div style={{ flex: 1, minHeight: 0, display: 'grid', columnGap: 58, rowGap: 14,
      gridTemplateColumns: portrait ? '1fr' : 'minmax(0,46fr) minmax(0,54fr)',
      gridTemplateRows: portrait ? 'minmax(0,41fr) minmax(0,59fr)' : 'minmax(0,1fr)' }}>
      <div style={{ alignSelf: 'center', minWidth: 0 }}>
        <div style={{ fontFamily: display, lineHeight: 1.15, fontWeight: 890, letterSpacing: '-.055em' }}>
          {[headlineLine1, headlineAccent].map((line, i) => {
            const reveal = seg(f, i * 6, 21 + i * 6, ease.reveal);
            return <div key={i} style={{ overflow: 'hidden', color: i ? accentInk : ink,
              fontSize: editorialLine(line, copyWidth - 12, portrait ? 94 : 112, display, 890) }}>
              <div style={{ transform: `translateY(${(1 - reveal) * 100}%)` }}>{line}</div>
            </div>;
          })}
        </div>
        <div data-archive-action style={{ marginTop: portrait ? 29 : 49, border: `1px solid ${edge}`,
          borderTop: `2px solid ${ink}`, background: foil, boxShadow: 'inset 0 1px #fffa,0 7px 21px #161a2012',
          display: 'grid', gridTemplateColumns: 'minmax(0,1.15fr) minmax(0,1fr)', alignItems: 'center',
          gap: 21, padding: portrait ? '15px 24px' : '17px 26px', borderRadius: 3 }}>
          <div style={{ minWidth: 0, borderRight: `1px solid ${edge}`, paddingRight: 17 }}>
            <div style={{ fontSize: editorialLine(actionButtonText, copyWidth * .49 - 46, 25, bodyFont, 600),
              color: muted, fontWeight: 600 }}>{actionButtonText}</div>
            <strong style={{ display: 'block', fontSize: editorialLine(commentKeyword, copyWidth * .49 - 46, 59, display, 850),
              fontFamily: display, letterSpacing: '-.05em', lineHeight: 1.16 }}>{commentKeyword}</strong>
          </div>
          <div style={{ fontSize: editorialLine(deliveryNote, copyWidth * .44 - 24, 30, bodyFont, 650),
            color: ink, fontWeight: 650, lineHeight: 1.35 }}>{deliveryNote}</div>
        </div>
        <StillWave color={accent} style={{ display: 'block', width: portrait ? '42%' : '52%', height: 28, marginTop: portrait ? 15 : 27 }} />
      </div>

      <div data-archive-stack style={{ position: 'relative', alignSelf: 'stretch', minHeight: 0,
        perspective: 1560, perspectiveOrigin: '46% 43%', transformStyle: 'preserve-3d' }}>
        <div aria-hidden style={{ position: 'absolute', left: '13%', right: '4%', bottom: '1%', height: '14%',
          background: `radial-gradient(ellipse at center,${dark ? '#0009' : '#4438273a'},transparent 69%)`,
          filter: 'blur(12px)', transform: 'rotate(-5deg)' }} />
        <div style={{ position: 'absolute', left: '6%', top: '8%', width: '75%', height: '60%',
          border: `1px solid ${edge}`, padding: 9, background: foil, borderRadius: 4,
          boxShadow: '0 3px 0 #837f75,0 23px 45px #17171a42,inset 0 1px #fffb',
          transform: `translateZ(${-12 - spread * 36}px) rotateX(${9 - spread * 5}deg) rotateY(${6 - spread * 12}deg) rotateZ(${-2 - spread * 7}deg)`,
          filter: `brightness(${1 - .1 * spread})` }}>
          <VaultImage src={assets.hero} alt="工作台档案底片" style={{
            objectPosition: assets.hero.endsWith('dark-mobile-studio.jpg') ? '50% 87%' : '50% 60%',
          }} />
        </div>
        <article style={{ position: 'absolute', left: '21%', top: '44%', width: '72%', height: '48%',
          padding: portrait ? '21px 25px' : '24px 29px', borderRadius: 5, overflow: 'hidden',
          border: `1px solid color-mix(in srgb,${accent} 48%,${muted})`, background: foil,
          boxShadow: `inset 0 2px #fffa, inset 0 -2px ${edge},0 3px 0 ${muted},0 18px 24px #18171b28,0 32px 54px #18171b35`,
          display: 'flex', flexDirection: 'column',
          transform: `translate3d(${(1 - lift) * -38}px,${(1 - lift) * 66 - settle * 4}px,${16 + lift * 48}px) rotateX(${9 - lift * 7}deg) rotateY(${-9 + lift * 6}deg) rotateZ(${-4 + lift * 6}deg)` }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 14, minHeight: 0, flex: '0 1 41%' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 15, minWidth: 0 }}>
              <i style={{ font: `italic 850 ${portrait ? 80 : 91}px/.98 ${display}`, letterSpacing: '-.08em' }}>
                {String(entries.length).padStart(2, '0')}
              </i>
              <b style={{ font: `750 ${editorialLine('完整资料档案', fileWidth * .39, 39, bodyFont, 750)}px ${bodyFont}` }}>完整资料档案</b>
            </div>
            <div style={{ width: '22%', height: '92%', border: `1px solid ${edge}`, minHeight: 0,
              overflow: 'hidden', borderRadius: 3, boxShadow: '0 1px 2px #15171830' }}>
              <VaultImage src={assets.verified} alt="核验盾牌" style={{ objectPosition: '50% 53%' }} />
            </div>
          </div>
          <div style={{ marginTop: 13, borderTop: `2px solid ${ink}`, flex: 1, minHeight: 0, display: 'grid',
            columnGap: 16, gridTemplateColumns: `repeat(${columns},minmax(0,1fr))`, gridAutoRows: 'minmax(0,1fr)' }}>
            {entries.map((entry, i) => {
              const number = String(i + 1).padStart(2, '0');
              const title = entry.replace(new RegExp(`^${number}[\\s、.·]+`), '');
              const start = 19 + i * 17 / Math.max(1, entries.length - 1);
              const reveal = seg(f, start, start + 16, ease.travel);
              const maxFont = Math.min(32, (portrait ? 120 : 154) / Math.max(3, Math.ceil(entries.length / columns)));
              return <div key={i} data-archive-entry style={{ ...clipRevealStyle(reveal), display: 'flex', gap: 14, alignItems: 'center',
                borderBottom: `1px solid ${edge}`, minWidth: 0, minHeight: 0 }}>
                <span style={{ flexShrink: 0, color: muted, font: `600 ${Math.min(23, maxFont)}px ${mono}` }}>{number}</span>
                <b style={{ fontSize: editorialLine(title, (fileWidth - 58) / columns - 53, maxFont, bodyFont, 650), fontWeight: 650 }}>{title}</b>
              </div>;
            })}
          </div>
          {glint > 0 && glint < 1 && <div aria-hidden style={{ position: 'absolute', top: '-35%', bottom: '-35%',
            left: `${-35 + 180 * glint}%`, width: '21%', transform: 'rotate(18deg)', pointerEvents: 'none',
            background: 'linear-gradient(90deg,transparent,#fff7,transparent)', opacity: .54 }} />}
        </article>
      </div>
    </div>
  </CinemaSheet>;
}
