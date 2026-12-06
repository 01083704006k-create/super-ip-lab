import type { FC } from 'react';
import type { CatalogItem, EditableFieldSpec } from './catalog';
import {
  ParallaxWallHero, defaultParallaxWallHeroProps,
  VersusSplitBattle, defaultVersusSplitBattleProps,
  FxCinematicTransitions, defaultFxCinematicTransitionsProps,
  FxAmbientParticles, defaultFxAmbientParticlesProps,
} from '../components';

type Wrapper = <T extends object>(component: FC<T>, edition?: CatalogItem['styleEdition']) => FC<Record<string, unknown>>;
type SceneInfo = {
  id: string; file: string; name: string; style: string; frames: number; summary: string;
  taxonomy: [string, string, string]; layout: string; avoid: string; topics: string[];
  fields: EditableFieldSpec[]; kind?: 'fx';
  forms?: string[]; jobs?: string[]; media?: CatalogItem['requiredMedia']; edition?: CatalogItem['styleEdition'];
};

const textField = (path: string, label: string, maxLength = 36): EditableFieldSpec => ({ path, label, maxLength });
const numberField = (path: string, label: string, min: number, max: number): EditableFieldSpec => ({ path, label, kind: 'number', min, max });
const choice = (path: string, label: string, options: string[]): EditableFieldSpec => ({ path, label, kind: 'select', options });

export function cinemaCatalog(wrap: Wrapper): CatalogItem[] {
  function scene<T extends object>(component: FC<T>, defaults: object, info: SceneInfo): CatalogItem {
    const [object, trigger, scenario] = info.taxonomy;
    return {
      id: info.id, name: info.name, shortLabel: info.name, kind: info.kind ?? 'component',
      forms: info.forms ?? ['科技发布片', '原理图解科普'], topics: info.topics, summary: info.summary,
      motionTaxonomy: { component: object, trigger, scenario }, visualJobs: info.jobs ?? [info.summary], layoutFamily: info.layout,
      requiredMedia: info.media ?? (info.id === 'fx-ambient-particles' ? 'none' : 'optional-image'), antiPatterns: [info.avoid],
      fps: 24, durationInFrames: info.frames, entryPath: 'src/components/' + info.file + '.tsx',
      ...(info.edition && { styleEdition: info.edition }),
      component: wrap(component, info.edition), defaultProps: { ...defaults, styleId: info.style }, editableFields: info.fields,
    };
  }
  return [
    scene(ParallaxWallHero, defaultParallaxWallHeroProps, {
      id: 'parallax-wall-hero', file: 'ParallaxWallHero', name: '五轨视差作品墙', style: 'nordic-mist-blue', frames: 84,
      summary: '五条斜轨反向滑行，前景监视器小窗播放多镜动态视频流（亦支持直接传入真实 MP4），镜面标题与读数同步落位。',
      taxonomy: ['摄影墙', '进场', '作品开场'], layout: 'tilted-parallax-wall', media: 'optional-video', avoid: '长正文不宜与移动轨道同屏',
      topics: ['产品功能演示', 'AI 工具教程'], fields: [textField('title', '主标题', 16), textField('subtitle', '副题', 40),
        textField('metricLabel', '指标名称', 24), numberField('metricValue', '指标终值', 0, 999999), textField('videoSrc', '小窗视频地址（留空播动态演示）', 2048)],
    }),
    scene(VersusSplitBattle, defaultVersusSplitBattleProps, {
      id: 'versus-split-battle', file: 'VersusSplitBattle', name: '分屏实测对决', style: 'nordic-mist-blue', frames: 96, edition: 'editorial',
      summary: '分割尺预备回拉后快速甩动、缓扫归位，两侧得分落定后盖下推荐章。',
      taxonomy: ['双方案', '回扫', '工具横评 PK'], layout: 'split-verdict-stage', media: 'none',
      jobs: ['对照两套方案的三项表现', '将推荐落在胜出方案旁'], avoid: '两侧评分应采用相同的单位、满分与计算方法。',
      forms: ['工具横评 PK', '数据复盘拆解'], topics: ['效率技巧盘点', 'AI 工具教程', '产品功能演示'],
      fields: [textField('heading', '对比标题', 14), textField('leftName', '方案 A 名称', 8), numberField('leftScore', '方案 A 得分', 0, 100),
        textField('rightName', '方案 B 名称', 8), numberField('rightScore', '方案 B 得分', 0, 100),
        textField('verdict', '推荐理由', 22), choice('winner', '推荐方', ['right', 'left'])],
    }),
    scene(FxCinematicTransitions, defaultFxCinematicTransitionsProps, {
      id: 'fx-cinematic-transitions', file: 'FxCinematicTransitions', name: '四式电影转场', kind: 'fx', style: 'obsidian-glass', frames: 72,
      summary: '用甩镜、斜切光刃、空间翻转或琥珀漏光交接两段实际画面。',
      taxonomy: ['镜头特效', '切换', '段落交接'], layout: 'optical-transition', avoid: '强烈转场留在有叙事转折的位置',
      topics: ['产品功能演示', 'AI 工具教程'], fields: [choice('mode', '转场方式', ['whip-pan','slash-wipe','flip-3d','light-leak']),
        textField('fromImage', '前镜头图片', 2048), textField('toImage', '后镜头图片', 2048)],
    }),
    scene(FxAmbientParticles, defaultFxAmbientParticlesProps, {
      id: 'fx-ambient-particles', file: 'FxAmbientParticles', name: '光尘与胶片颗粒', kind: 'fx', style: 'obsidian-glass', frames: 72,
      summary: '在透明层上绘制确定性光尘、电子脉冲或细颗粒，可直接覆在录屏上。',
      taxonomy: ['镜头特效', '持续', '空间氛围'], layout: 'transparent-atmosphere', avoid: '录屏小字区域宜降低强度',
      topics: ['产品功能演示', '原理动画拆解'], fields: [choice('mode', '粒子类型', ['amber-dust','cyber-pulse','film-grain']),
        numberField('intensity', '强度', 0, 2)],
    }),
  ];
}
