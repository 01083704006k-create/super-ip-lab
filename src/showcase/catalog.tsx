import React from 'react';
import type { EditableFieldSpec, SelectionMeta } from '../../registry/schema';
import { isEditableArrayIndex } from '../../registry/schema';
import { cinemaCatalog } from './cinemaCatalog';
import { getVideoStyle, VideoStyleProvider } from '../styles';
import {
  DirectoryGridCard,
  ScreencastFocusShell,
  EndingCtaCard,
  KineticHookHero,
  LayeredArchitectureStack,
  ChecklistRevealCard,
  defaultDirectoryGridCardProps,
  defaultScreencastFocusShellProps,
  defaultEndingCtaCardProps,
  defaultKineticHookHeroProps,
  defaultLayeredArchitectureStackProps,
  defaultChecklistRevealCardProps,
} from '../components';
import {
  SoftwareTutorialVideo,
  SOFTWARE_TUTORIAL_TIMELINE,
  SOFTWARE_TUTORIAL_CHAPTERS,
  defaultSoftwareTutorialProps,
} from '../templates/software-tutorial';

export type CatalogKind = 'template' | 'component' | 'fx';

export type { EditableFieldSpec } from '../../registry/schema';

export interface ChapterMarker {
  label: string;
  frame: number;
}

export interface CatalogItem extends SelectionMeta {
  id: string;
  name: string;
  shortLabel: string;
  kind: CatalogKind;
  forms: string[];
  topics: string[];
  summary: string;
  fps: number;
  durationInFrames: number;
  entryPath: string;
  component: React.FC<Record<string, unknown>>;
  defaultProps: Record<string, unknown>;
  editableFields: EditableFieldSpec[];
  chapters?: ChapterMarker[];
}

function wrapWithTheme<T extends object>(Comp: React.FC<T>, edition?: CatalogItem['styleEdition']): React.FC<Record<string, unknown>> {
  return (props) => {
    const styleId = typeof props.styleId === 'string' ? props.styleId : 'crisp-violet';
    const style = getVideoStyle(styleId, edition);
    return (
      <VideoStyleProvider style={style}>
        <Comp {...(props as unknown as T)} />
      </VideoStyleProvider>
    );
  };
}

const t = SOFTWARE_TUTORIAL_TIMELINE;

export const SHOWCASE_CATALOG: CatalogItem[] = [
  {
    id: 'software-tutorial', styleEdition: 'editorial',
    motionTaxonomy: { component: '卡片・群组', trigger: '切换', scenario: '软件实操' },
    visualJobs: ['把开场、目录、实操、原理和结尾排成一条时间线'],
    layoutFamily: 'tutorial-sequence',
    requiredMedia: 'optional-video',
    antiPatterns: ['只有一个概念时不必套整片样板'],
    name: '软件实操教程（全片样板）',
    shortLabel: '完整样板',
    kind: 'template',
    forms: ['软件实操教程', '效率工具拆解'],
    topics: ['AI 工具教程', '效率技巧盘点', '产品功能演示'],
    summary: '从计划模式的开场钩子进入焦点目录，推近录屏操作，拆解执行层级，落在资料档案。',
    fps: t.fps,
    durationInFrames: t.totalFrames,
    entryPath: 'src/templates/software-tutorial/SoftwareTutorialVideo.tsx',
    component: SoftwareTutorialVideo as unknown as React.FC<Record<string, unknown>>,
    defaultProps: defaultSoftwareTutorialProps as unknown as Record<string, unknown>,
    editableFields: [
      { path: 'opening.focus', label: '开场核心词', maxLength: 12 },
      { path: 'opening.takeaway', label: '开场副句', maxLength: 26 },
      { path: 'directory.headingAccent', label: '目录高亮标题' },
      { path: 'screencast.chapterTitle', label: '实录章节标题' },
      { path: 'concept.heading', label: '架构标题', maxLength: 18 },
      { path: 'ending.commentKeyword', label: '评论领文档关键词' },
    ],
    chapters: SOFTWARE_TUTORIAL_CHAPTERS,
  },
  {
    id: 'directory-grid-card', styleEdition: 'editorial',
    motionTaxonomy: { component: '卡片・群组', trigger: '强调', scenario: '目录导航' },
    visualJobs: ['展示多章节并指出当前进度'],
    layoutFamily: 'directory-grid',
    requiredMedia: 'none',
    antiPatterns: ['不把详细正文塞进目录格'],
    name: '目录总览与聚焦高亮卡',
    shortLabel: '目录高亮',
    kind: 'component',
    forms: ['软件实操教程', '效率工具拆解'],
    topics: ['效率技巧盘点', 'AI 工具教程'],
    summary: '实体工作台照片与八项索引相对排布，当前章节从索引列抬升，主卡展开对应说明。',
    fps: 24,
    durationInFrames: 96,
    entryPath: 'src/components/DirectoryGridCard.tsx',
    component: wrapWithTheme(DirectoryGridCard, 'editorial'),
    defaultProps: { styleId: 'lange-warm-paper', ...defaultDirectoryGridCardProps },
    editableFields: [
      { path: 'heading', label: '目录标题前缀' },
      { path: 'headingAccent', label: '高亮标题' },
      { path: 'statusPill', label: '右上角进度' },
    ],
  },
  {
    id: 'screencast-focus-shell', styleEdition: 'editorial',
    motionTaxonomy: { component: '界面互动', trigger: '强调', scenario: '软件实操' },
    visualJobs: ['先给录屏全景，再把视线引到实际按钮'],
    layoutFamily: 'recording-window',
    requiredMedia: 'optional-video',
    antiPatterns: ['不要用贴纸盖住录屏正文或把模拟界面当真录屏'],
    name: '零遮挡录屏推镜壳',
    shortLabel: '推镜录屏',
    kind: 'component',
    forms: ['软件实操教程', '产品功能演示'],
    topics: ['AI 工具教程', '产品功能演示'],
    summary: '悬浮硬件视窗回正后推近操作热点，章节、操作提示与字幕沿视窗外侧排布。',
    fps: 24,
    durationInFrames: 120,
    entryPath: 'src/components/ScreencastFocusShell.tsx',
    component: wrapWithTheme(ScreencastFocusShell, 'editorial'),
    defaultProps: { styleId: 'nordic-mist-blue', ...defaultScreencastFocusShellProps },
    editableFields: [
      { path: 'stepLabel', label: '章节编号' },
      { path: 'chapterTitle', label: '操作要点标题' },
      { path: 'progressText', label: '右上角进度' },
      { path: 'caption', label: '底部字幕' },
    ],
  },
  {
    id: 'ending-cta-card', styleEdition: 'editorial',
    motionTaxonomy: { component: '卡片・群组', trigger: '进场', scenario: '结尾行动' },
    visualJobs: ['预览资料并给出一个清晰的领取动作'],
    layoutFamily: 'cta-split',
    requiredMedia: 'none',
    antiPatterns: ['不同时要求关注、转发和多个独立动作'],
    name: '结尾回顾 + 评论领文档卡',
    shortLabel: '结尾 CTA',
    kind: 'component',
    forms: ['软件实操教程', '原理图解科普'],
    topics: ['AI 工具教程', '效率技巧盘点'],
    summary: '资料档案扇形展开，认证窗与清单依次落位，金属铭牌给出评论关键词。',
    fps: 24,
    durationInFrames: 96,
    entryPath: 'src/components/EndingCtaCard.tsx',
    component: wrapWithTheme(EndingCtaCard, 'editorial'),
    defaultProps: { styleId: 'lange-warm-paper', ...defaultEndingCtaCardProps },
    editableFields: [
      { path: 'badgeText', label: '顶部来源标记' },
      { path: 'headlineLine1', label: '收口第一行' },
      { path: 'headlineAccent', label: '高亮第二行' },
      { path: 'commentKeyword', label: '评论关键词' },
    ],
  },
  {
    id: 'kinetic-hook-hero',
    name: '电影扫光数字钩子',
    shortLabel: '扫字钩子',
    kind: 'component',
    forms: ['软件实操教程', '原理图解科普', '效率工具拆解'],
    topics: ['AI 工具教程', '效率技巧盘点'],
    summary: '实景与雕塑慢推入焦，镜面扫光掠过一个核心数字，底部声波随镜头起伏。',
    motionTaxonomy: { component: '文字', trigger: '进场', scenario: '标题・Hero' },
    visualJobs: ['用遮罩扫字揭示一条结论', '用一个超大数字在开场 3 秒建立焦点'],
    layoutFamily: 'single-focus-hook',
    requiredMedia: 'optional-image',
    antiPatterns: ['不把多条卖点或两个并列数字放在同一画面'],
    fps: 30,
    durationInFrames: 90,
    entryPath: 'src/components/KineticHookHero.tsx',
    component: wrapWithTheme(KineticHookHero),
    defaultProps: { styleId: 'lange-warm-paper', ...defaultKineticHookHeroProps },
    editableFields: [
      { path: 'eyebrow', label: '顶部标尺文字', kind: 'text', maxLength: 24 },
      { path: 'focus', label: '核心数字或结论', kind: 'text', maxLength: 12 },
      { path: 'takeaway', label: '一句解释', kind: 'text', maxLength: 26 },
    ],
  },
  {
    id: 'layered-architecture-stack',
    name: '三维架构爆炸图',
    shortLabel: '分层架构',
    kind: 'component',
    forms: ['软件实操教程', '原理图解科普', '效率工具拆解'],
    topics: ['AI 工具教程', '原理动画拆解'],
    summary: '四片悬浮层板展开为架构切面，数据穿过中央光柱，铭牌解释当前层。',
    motionTaxonomy: { component: '卡片・群组', trigger: '强调', scenario: '架构分层' },
    visualJobs: ['拆解模型、协议、Agent 与工作流的层级', '沿连接路径突出一个关键层'],
    layoutFamily: 'exploded-layer-stack',
    requiredMedia: 'none',
    antiPatterns: ['不把缺少层级关系的平行指标画成上下依赖'],
    fps: 30,
    durationInFrames: 144,
    entryPath: 'src/components/LayeredArchitectureStack.tsx',
    component: wrapWithTheme(LayeredArchitectureStack),
    defaultProps: { styleId: 'lange-warm-paper', ...defaultLayeredArchitectureStackProps },
    editableFields: [
      { path: 'heading', label: '架构标题', kind: 'text', maxLength: 18 },
      { path: 'highlightedLayer', label: '高亮层号（1–4）', kind: 'number', min: 1, max: 4 },
      ...defaultLayeredArchitectureStackProps.layers.flatMap((_, index) => [
        { path: 'layers.' + index + '.title', label: 'L' + (index + 1) + ' 铭牌名称', maxLength: 16 },
        { path: 'layers.' + index + '.detail', label: 'L' + (index + 1) + ' 铭牌解读', maxLength: 42 },
      ]),
    ],
  },
  {
    id: 'checklist-reveal-card', styleEdition: 'editorial',
    name: '逐项打勾与正反对比',
    shortLabel: '清单对照',
    kind: 'component',
    forms: ['软件实操教程', '原理图解科普', '效率工具拆解'],
    topics: ['AI 工具教程', '效率技巧盘点'],
    summary: '按口播时刻揭示行动清单，支持左右正反对比，末尾以重力印章收口。',
    motionTaxonomy: { component: '卡片・群组', trigger: '强调', scenario: '数据对比・步骤推进' },
    visualJobs: ['随口播 cue 逐项打勾确认', '左右对照模糊指令和可验收写法'],
    layoutFamily: 'cue-checklist',
    requiredMedia: 'none',
    antiPatterns: ['不在一页放超过四项的检查清单', '不把步骤清单当成定量图表'],
    fps: 30,
    durationInFrames: 150,
    entryPath: 'src/components/ChecklistRevealCard.tsx',
    component: wrapWithTheme(ChecklistRevealCard, 'editorial'),
    defaultProps: { styleId: 'lange-warm-paper', ...defaultChecklistRevealCardProps },
    editableFields: [
      { path: 'heading', label: '清单标题', kind: 'text', maxLength: 18 },
      { path: 'mode', label: '清单或正反对比', kind: 'select', options: ['checklist', 'compare'] },
      { path: 'stamp', label: '末尾印章', kind: 'text', maxLength: 10 },
    ],
  },
  ...cinemaCatalog(wrapWithTheme),
];

export const ALL_TOPIC_FILTERS = [
  '全部题材',
  'AI 工具教程',
  '效率技巧盘点',
  '产品功能演示',
  '原理动画拆解',
];

export function getNestedValue(obj: Record<string, unknown>, path: string): string | number {
  const parts = path.split('.');
  let cur: unknown = obj;
  for (const p of parts) {
    if (Array.isArray(cur)) {
      if (!isEditableArrayIndex(p, cur)) return '';
      cur = cur[Number(p)];
    } else if (cur && typeof cur === 'object' && Object.hasOwn(cur, p)) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      return '';
    }
  }
  return typeof cur === 'string' || typeof cur === 'number' ? cur : '';
}

export function setNestedValue(
  obj: Record<string, unknown>,
  path: string,
  value: string | number
): Record<string, unknown> {
  const parts = path.split('.');
  function replace(node: unknown, depth: number): unknown {
    if (depth === parts.length) return value;
    const key = parts[depth];
    if (Array.isArray(node)) {
      if (!isEditableArrayIndex(key, node)) return node;
      const idx = Number(key);
      const result = node.slice();
      result[idx] = replace(node[idx], depth + 1);
      return result;
    }
    const record = (node ?? {}) as Record<string, unknown>;
    return { ...record, [key]: replace(record[key], depth + 1) };
  }
  return replace(obj, 0) as Record<string, unknown>;
}
