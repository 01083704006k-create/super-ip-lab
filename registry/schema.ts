import { SEMANTIC_STEPS, type VideoStyleTokens } from '../src/styles/types';
import { compositionId, VIDEO_FORMATS } from './formats';

export type VideoFormat = keyof typeof VIDEO_FORMATS;
export type JsonValue = null | boolean | number | string | JsonValue[] | { [key: string]: JsonValue };

interface CatalogMeta {
  id: string;
  name: string;
  summary: string;
  forms: string[];
  topics: string[];
  formats: VideoFormat[];
  entry: string;
  defaultProps: Record<string, JsonValue>;
}

export interface StyleMeta extends CatalogMeta {
  kind: 'style';
  tokensEntry: string;
  defaultTemplateId: string;
  swatches: string[];
  safeArea: VideoStyleTokens['safeArea'];
  audioBenchmark: VideoStyleTokens['audioBenchmark'] & { sfxPack: string[] };
  coverGuideline: VideoStyleTokens['coverGuideline'];
  semanticScale?: VideoStyleTokens['semanticScale'];
  motionSpec?: VideoStyleTokens['motionSpec'];
  surfaceMode?: VideoStyleTokens['surfaceMode'];
  glassOverlay?: string;
  vignetteCss?: string;
  defaultVaultAssets?: VideoStyleTokens['defaultVaultAssets'];
}

export interface EditableFieldSpec {
  path: string;
  label: string;
  placeholder?: string;
  kind?: 'text' | 'number' | 'select';
  maxLength?: number;
  min?: number;
  max?: number;
  options?: string[];
}

export interface SelectionMeta {
  styleEdition?: 'editorial';
  motionTaxonomy?: { component: string; trigger: string; scenario: string };
  visualJobs?: string[];
  layoutFamily?: string;
  requiredMedia?: 'none' | 'optional-video' | 'optional-image';
  antiPatterns?: string[];
}

interface RenderableMeta extends CatalogMeta, SelectionMeta {
  styleId: string;
  fps: number;
  durationInFrames: number;
  compositionIds: Record<VideoFormat, string>;
  editableFields: EditableFieldSpec[];
  chapters?: { label: string; frame: number }[];
}

export interface ComponentMeta extends RenderableMeta {
  kind: 'component';
}

export interface FxMeta extends RenderableMeta {
  kind: 'fx';
}

export interface AssetMeta {
  id: string;
  kind: 'asset';
  name: string;
  path: string;
  sha256: string;
  styleTags: string[];
  topics: string[];
  usage: string;
  origin: string;
  redistributable: boolean;
}

export interface TemplateMeta extends RenderableMeta {
  kind: 'template';
  componentIds: string[];
  fxIds?: string[];
}

export interface Registry {
  schemaVersion: 1;
  styles: StyleMeta[];
  templates: TemplateMeta[];
  components: ComponentMeta[];
  fx: FxMeta[];
  assets: AssetMeta[];
}

function check(truth: unknown, message: string): asserts truth {
  if (!truth) throw new Error(message);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function uniqueTextList(value: unknown, at: string): asserts value is string[] {
  check(Array.isArray(value) && value.length && value.every(isText)
    && new Set(value).size === value.length, `${at} 需要非空且不重复的字符串列表`);
}

function safeEntry(value: unknown, prefix: string): asserts value is string {
  check(typeof value === 'string' && value.startsWith(prefix)
    && !/[:\\?#\x00-\x1f]/.test(value) && value.split('/').every(p => p && p !== '.' && p !== '..'),
    `入口须为 ${prefix} 下的相对文件路径：${String(value)}`);
}

function validJson(value: unknown, parents = new Set<object>()): boolean {
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return true;
  if (typeof value === 'number') return Number.isFinite(value);
  if (typeof value !== 'object' || parents.has(value)) return false;
  if (!Array.isArray(value) && Object.getPrototypeOf(value) !== Object.prototype
    && Object.getPrototypeOf(value) !== null) return false;
  parents.add(value);
  const ok = Object.values(value).every(child => validJson(child, parents));
  parents.delete(value);
  return ok;
}

function checkStyle(item: Record<string, unknown>, templateIds: Set<string>, assetPaths: Set<string>) {
  check(item.tokensEntry === item.entry && isText(item.defaultTemplateId)
    && templateIds.has(item.defaultTemplateId), `${item.id} 的 Token 入口或默认模板无效`);
  uniqueTextList(item.swatches, `${item.id}.swatches`);
  check(item.swatches.every(color => /^#[\da-f]{6}$/i.test(color)), `${item.id} 的色板无效`);
  if (item.surfaceMode !== undefined) {
    check(item.surfaceMode === 'light' || item.surfaceMode === 'dark', `${item.id}.surfaceMode 无效`);
  }
  for (const field of ['glassOverlay', 'vignetteCss']) {
    check(item[field] === undefined || isText(item[field]), `${item.id}.${field} 无效`);
  }
  if (item.defaultVaultAssets !== undefined) {
    const assets = item.defaultVaultAssets;
    check(isRecord(assets) && ['hero', 'detail', 'compare', 'verified'].every(key => {
      const value = assets[key];
      return isText(value) && assetPaths.has(value);
    }), `${item.id}.defaultVaultAssets 引用了未知素材`);
  }
  if (item.semanticScale !== undefined) {
    const scale = item.semanticScale;
    check(isRecord(scale), `${item.id}.semanticScale 格式无效`);
    for (const group of ['neutral', 'accent', 'success', 'danger']) {
      const ramp = scale[group];
      check(isRecord(ramp) && Object.keys(ramp).length === SEMANTIC_STEPS.length
        && SEMANTIC_STEPS.every(step => typeof ramp[step] === 'string' && /^#[\da-f]{6}$/i.test(ramp[step])),
      `${item.id}.semanticScale.${group} 须含 12 阶有效颜色`);
    }
  }
  if (item.motionSpec !== undefined) {
    const spec = item.motionSpec;
    check(isRecord(spec) && finiteNumber(spec.revealSeconds) && spec.revealSeconds > 0
      && isRecord(spec.lagSeconds), `${item.id}.motionSpec 格式无效`);
    const { near, mid, far } = spec.lagSeconds;
    check(finiteNumber(near) && finiteNumber(mid) && finiteNumber(far) && 0 <= near && near <= mid && mid <= far,
      `${item.id}.motionSpec.lagSeconds 无效`);
  }
  const audio = item.audioBenchmark;
  check(isRecord(audio) && ['bgmStyle', 'referenceNote', 'targetRmsDbfs', 'peakCeilingDbfs']
    .every(key => isText(audio[key])), `${item.id} 的音频基准不完整`);
  uniqueTextList(audio.sfxHints, `${item.id}.sfxHints`);
  uniqueTextList(audio.sfxPack, `${item.id}.sfxPack`);
  const cover = item.coverGuideline;
  check(isRecord(cover) && ['headlineRule', 'accentColor', 'safeZoneNote'].every(key => isText(cover[key])),
    `${item.id} 的封面规范不完整`);
  const safe = item.safeArea;
  check(isRecord(safe), `${item.id} 缺少安全区`);
  for (const { suffix, width, height } of Object.values(VIDEO_FORMATS)) {
    const insets = safe[suffix];
    check(isRecord(insets) && ['left', 'right', 'top', 'bottom'].every(key =>
      typeof insets[key] === 'number' && Number.isFinite(insets[key]) && insets[key] >= 0)
      && Number(insets.left) + Number(insets.right) < width
      && Number(insets.top) + Number(insets.bottom) < height, `${item.id} 的 ${suffix} 安全区无效`);
  }
}

function finiteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function checkEditableValue(field: Record<string, unknown>, value: unknown, at: string) {
  const { kind = 'text', min, max, maxLength, options } = field;
  check(kind === 'text' || kind === 'number' || kind === 'select', `${at} 的 kind 无效`);
  check(kind === 'text' || maxLength === undefined, `${at} 仅文本字段支持 maxLength`);
  check(kind === 'number' || (min === undefined && max === undefined), `${at} 仅数字字段支持 min/max`);
  check(kind === 'select' || options === undefined, `${at} 仅选项字段支持 options`);
  if (kind === 'number') {
    check((min === undefined || finiteNumber(min)) && (max === undefined || finiteNumber(max))
      && (min === undefined || max === undefined || min <= max), `${at} 的 min/max 无效`);
    check(finiteNumber(value) && (min === undefined || value >= min) && (max === undefined || value <= max),
      `${at} 的默认 Props 须为范围内的数字`);
  } else if (kind === 'select') {
    uniqueTextList(options, `${at}.options`);
    check(typeof value === 'string' && options.includes(value), `${at} 的默认 Props 不在 options 内`);
  } else {
    check(maxLength === undefined || (finiteNumber(maxLength) && Number.isSafeInteger(maxLength) && maxLength > 0),
      `${at} 的 maxLength 无效`);
    check(typeof value === 'string' && (maxLength === undefined || value.length <= maxLength),
      `${at} 的默认 Props 须为符合 maxLength 的文本`);
  }
}

function checkSelection(item: Record<string, unknown>) {
  const { motionTaxonomy, visualJobs, layoutFamily, requiredMedia, antiPatterns } = item;
  check(item.styleEdition === undefined || item.styleEdition === 'editorial', `${item.id}.styleEdition 无效`);
  if (motionTaxonomy !== undefined) {
    check(isRecord(motionTaxonomy) && ['component', 'trigger', 'scenario'].every(key => isText(motionTaxonomy[key])),
      `${item.id}.motionTaxonomy 的三个维度须为非空文本`);
  }
  if (visualJobs !== undefined) uniqueTextList(visualJobs, `${item.id}.visualJobs`);
  if (antiPatterns !== undefined) uniqueTextList(antiPatterns, `${item.id}.antiPatterns`);
  if (layoutFamily !== undefined) check(isText(layoutFamily), `${item.id}.layoutFamily 无效`);
  if (requiredMedia !== undefined) {
    check(['none', 'optional-video', 'optional-image'].some(value => value === requiredMedia),
      `${item.id}.requiredMedia 无效`);
  }
}

export function isEditableArrayIndex(key: string, array: readonly unknown[]): boolean {
  return /^(0|[1-9]\d*)$/.test(key) && Number(key) < array.length && Object.hasOwn(array, key);
}

function checkRenderable(item: Record<string, unknown>, styleIds: Set<string>) {
  checkSelection(item);
  check(isText(item.styleId) && styleIds.has(item.styleId), `${item.id} 引用了未知风格 ${item.styleId}`);
  const duration = item.durationInFrames;
  check(typeof duration === 'number' && Number.isSafeInteger(duration) && duration > 0
    && typeof item.fps === 'number' && Number.isFinite(item.fps) && item.fps > 0,
    `${item.id} 的帧率或时长无效`);
  const ids = item.compositionIds;
  check(isRecord(ids) && Object.keys(ids).length === Object.keys(VIDEO_FORMATS).length
    && (Object.keys(VIDEO_FORMATS) as VideoFormat[]).every(format =>
      ids[format] === compositionId(String(item.id), format)), `${item.id} 的 Composition ID 无效`);
  const paths = new Set<string>();
  check(Array.isArray(item.editableFields), `${item.id} 缺少 editableFields`);
  for (const field of item.editableFields) {
    check(isRecord(field) && isText(field.label) && isText(field.path) && !paths.has(field.path)
      && (field.placeholder === undefined || typeof field.placeholder === 'string'),
      `${item.id} 的可编辑字段无效或重复`);
    let value: unknown = item.defaultProps;
    for (const key of field.path.split('.')) {
      if (Array.isArray(value)) {
        check(isEditableArrayIndex(key, value), `${item.id}.${field.path} 的数组索引无效或越界`);
        value = value[Number(key)];
      } else {
        check(isRecord(value) && Object.hasOwn(value, key), `${item.id} 的默认 Props 缺少字段 ${field.path}`);
        value = value[key];
      }
    }
    checkEditableValue(field, value, `${item.id}.${field.path}`);
    paths.add(field.path);
  }
  if (item.chapters !== undefined) {
    check(Array.isArray(item.chapters), `${item.id}.chapters 须为数组`);
    let previous = -1;
    for (const chapter of item.chapters) {
      check(isRecord(chapter) && isText(chapter.label) && typeof chapter.frame === 'number'
        && Number.isSafeInteger(chapter.frame) && chapter.frame > previous && chapter.frame < duration,
        `${item.id} 的章节帧超界或顺序无效`);
      previous = chapter.frame;
    }
  }
}

type ReadableRegistry = Omit<Registry, 'fx' | 'assets'> & Partial<Pick<Registry, 'fx' | 'assets'>>;

export function validateRegistry(input: unknown): asserts input is ReadableRegistry {
  check(isRecord(input) && input.schemaVersion === 1, '不支持的注册表版本');
  const legacy = input.fx === undefined && input.assets === undefined;
  const ids = { style: new Set<string>(), template: new Set<string>(), component: new Set<string>(), fx: new Set<string>() };
  const all = new Set<string>();
  const entries: Record<string, unknown>[] = [];
  for (const kind of ['style', 'template', 'component', 'fx'] as const) {
    const items = kind === 'fx' && legacy ? [] : input[kind === 'fx' ? 'fx' : `${kind}s`];
    check(Array.isArray(items) && (kind === 'fx' || items.length), `注册表缺少 ${kind}`);
    for (const item of items) {
      check(isRecord(item) && item.kind === kind && isText(item.id)
        && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(item.id), `${kind} ID 或 kind 无效`);
      check(!all.has(item.id), `重复的 ID：${item.id}`);
      all.add(item.id);
      ids[kind].add(item.id);
      check(isText(item.name) && isText(item.summary), `${item.id} 缺少名称或摘要`);
      uniqueTextList(item.forms, `${item.id}.forms`);
      uniqueTextList(item.topics, `${item.id}.topics`);
      uniqueTextList(item.formats, `${item.id}.formats`);
      check(item.formats.length === Object.keys(VIDEO_FORMATS).length
        && item.formats.every(format => Object.hasOwn(VIDEO_FORMATS, format)), `${item.id} 的比例不完整或未知`);
      const prefix = kind === 'component' || kind === 'fx' ? 'src/components/' : `src/${kind}s/${item.id}/`;
      safeEntry(item.entry, prefix);
      check(isRecord(item.defaultProps) && validJson(item.defaultProps)
        && item.defaultProps.styleId === (kind === 'style' ? item.id : item.styleId),
        `${item.id} 的默认 Props 无效或 styleId 不一致`);
      entries.push(item);
    }
  }
  const assetPaths = new Set<string>();
  const assets = legacy ? [] : input.assets;
  check(Array.isArray(assets), '注册表缺少 assets');
  for (const asset of assets) {
    check(isRecord(asset) && asset.kind === 'asset' && isText(asset.id)
      && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(asset.id), '素材 ID 或 kind 无效');
    check(!all.has(asset.id), `重复的 ID：${asset.id}`);
    all.add(asset.id);
    safeEntry(asset.path, 'assets/vault/');
    check(asset.path === `assets/vault/${asset.id}.jpg` || asset.path === `assets/vault/${asset.id}.png`,
      `${asset.id} 的素材文件名或格式无效`);
    assetPaths.add(asset.path);
    check(isText(asset.sha256) && /^[a-f0-9]{64}$/.test(asset.sha256), `${asset.id} 的 SHA-256 无效`);
    uniqueTextList(asset.styleTags, `${asset.id}.styleTags`);
    uniqueTextList(asset.topics, `${asset.id}.topics`);
    check(asset.styleTags.every(id => ids.style.has(id)), `${asset.id} 引用了未知画风`);
    check(isText(asset.name) && isText(asset.usage) && isText(asset.origin)
      && asset.redistributable === true, `${asset.id} 缺少名称、用途、来源或再分发许可`);
  }
  for (const item of entries) {
    if (item.kind === 'style') {
      checkStyle(item, ids.template, assetPaths);
    } else {
      checkRenderable(item, ids.style);
      if (item.kind === 'template') {
        uniqueTextList(item.componentIds, `${item.id}.componentIds`);
        check(item.componentIds.every(id => ids.component.has(id)), `${item.id} 引用了未知组件`);
        if (item.fxIds !== undefined) {
          uniqueTextList(item.fxIds, `${item.id}.fxIds`);
          check(item.fxIds.every(id => ids.fx.has(id)), `${item.id} 引用了未知特效`);
        }
      }
    }
  }
}
