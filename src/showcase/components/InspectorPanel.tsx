import {GoldFiles,goldItem} from '../Gold';
import React, { useState } from 'react';
import { Copy, Check, RotateCcw, Code2, Sparkles, Volume2, Palette } from 'lucide-react';
import type { VideoAspect, VideoStyleTokens } from '../../styles';
import { getNestedValue, type CatalogItem } from '../catalog';
import { copyText as writeClipboard } from '../clipboard';

interface InspectorPanelProps {
  style: VideoStyleTokens;
  item: CatalogItem;
  aspect: VideoAspect;
  inputProps: Record<string, unknown>;
  onChangeProp: (path: string, value: string | number) => void;
  onResetProps: () => void;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  style,
  item,
  aspect,
  inputProps,
  onChangeProp,
  onResetProps,
}) => {
  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);
  const [showJson, setShowJson] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const aspectText = aspect === 'landscape' ? '16:9 横屏 (1920x1080)' : '9:16 竖屏 (1080x1920)';
  const targetId = item.kind === 'template' ? 'template_id' : item.kind === 'fx' ? 'fx_id' : 'component_ids';
  const agentDirective = item.id===goldItem.id ? `请复用蓝哥暖金口播。${inputProps.layout==="daodao"?"排版使用暖金视频工作台/src/showcase/interview.css（访谈版），保持原黑色蒙板和原版安全区。":""}母版在暖金视频工作台/public/gold/全程换色母版.html。保留人物构图、名片和动效，按新原声重对字幕、卡片与音效，先交 HTML 预览。\nstyle_id: ${style.id}\ntemplate_id: ${item.id}\n画幅: ${aspectText}` : `请调用 video-style-kit 技能，按以下 ID 复用，保留当前 Props，再按本期文案调整。\nstyle_id: ${style.id}\n${targetId}: ${item.id}\n画幅: ${aspectText}`;
  const agentPrompt = `${agentDirective}\n\nProps\n${JSON.stringify(inputProps, null, 2)}`;

  const copyText = async (text: string, onSuccess: () => void) => {
    try {
      await writeClipboard(text);
      setCopyError(false);
    } catch {
      setCopyError(true);
      return;
    }
    onSuccess();
  };

  const swatches = [
    { name: '底色', hex: style.colors.canvasBgAlt },
    { name: '表面', hex: style.colors.cardBg },
    { name: '主墨色', hex: style.colors.inkPrimary },
    { name: '主强调', hex: style.colors.accent },
    { name: '强调浅底', hex: style.colors.accentSoft },
    { name: '翡翠绿', hex: style.colors.success },
  ];

  return (
    <aside className="vsk-inspector" aria-label="调用指令与风格参数面板">
      <div className="section-kicker">INSPECTOR</div>
      {copyError && <p role="status">浏览器未允许复制，请选中指令文本复制。</p>}
      {/* Card 1: Agent Prompt Generator (Primary Task) */}
      <div className="vsk-panel-card vsk-prompt-card">
        <div className="vsk-panel-title-row">
          <span className="vsk-panel-title">
            <Sparkles size={15} />
            复用当前镜头
          </span>
        </div>

        <pre className="vsk-prompt-preview">
          <code>{agentDirective}</code>
        </pre>

        <div className="vsk-prompt-actions">
          <button
            type="button"
            className={`vsk-btn-primary ${copiedPrompt ? 'copied' : ''}`}
            onClick={() =>
              copyText(agentPrompt, () => {
                setCopiedPrompt(true);
                window.setTimeout(() => setCopiedPrompt(false), 1800);
              })
            }
          >
            {copiedPrompt ? <Check size={15} /> : <Copy size={15} />}
            <span>{copiedPrompt ? '已复制，直接发给 AI' : '复制 AI 调用指令'}</span>
          </button>

          <button
            type="button"
            className="vsk-btn-secondary"
            onClick={() => setShowJson((v) => !v)}
            title="展开或收起组件 Props JSON"
          >
            <Code2 size={15} />
            <span>{showJson ? '收起 JSON' : 'Props'}</span>
          </button>
        </div>

        {showJson && (
          <div className="vsk-json-drawer">
            <div className="vsk-json-bar">
              <span>{item.entryPath}</span>
              <button
                type="button"
                onClick={() =>
                  copyText(JSON.stringify(inputProps, null, 2), () => {
                    setCopiedJson(true);
                    window.setTimeout(() => setCopiedJson(false), 1600);
                  })
                }
              >
                {copiedJson ? '已复制' : '复制 JSON'}
              </button>
            </div>
            <pre>
              <code>{JSON.stringify(inputProps, null, 2)}</code>
            </pre>
          </div>
        )}
      </div>

      {/* Card 2: Live Copy Playground */}
      <div className="vsk-panel-card inspector-fields">
        <div className="vsk-panel-title-row">
          <span className="vsk-panel-title">{item.id===goldItem.id?'访谈包装审片':'镜头参数'}</span>
          <button type="button" className="vsk-link-btn" onClick={onResetProps}>
            <RotateCcw size={13} />
            <span>{item.id===goldItem.id?'恢复本版':'恢复默认'}</span>
          </button>
        </div>

        <div className="vsk-field-list">
          {item.editableFields.map((field) => {
            if (field.path.startsWith('layers.') && Number(field.path.split('.')[1]) + 1 !== Math.round(Number(inputProps.highlightedLayer))) return null;
            const value = getNestedValue(inputProps, field.path);
            return (
              <label key={field.path} className="vsk-field">
                <span>{field.label}</span>
                {field.kind === 'select' ? (
                  <select value={value} onChange={(e) => onChangeProp(field.path, e.target.value)}>
                    {field.options?.map(option => <option key={option} value={option}>{({
                      'whip-pan': '甩镜模糊', 'slash-wipe': '斜切光刃', 'flip-3d': '空间翻转', 'light-leak': '胶片漏光',
                      'amber-dust': '琥珀光尘', 'cyber-pulse': '电子脉冲', 'film-grain': '胶片颗粒',
                    } as Record<string, string>)[option] ?? option}</option>)}
                  </select>
                ) : field.kind === 'number' ? (
                  <input type="number" value={value} min={field.min} max={field.max} step={field.path === 'highlightedLayer' ? 1 : 'any'}
                    onChange={(e) => {
                      const next = e.currentTarget.valueAsNumber;
                      if (Number.isFinite(next) && e.currentTarget.validity.valid) onChangeProp(field.path, next);
                    }} />
                ) : (
                  <input type="text" value={value} maxLength={field.maxLength}
                    onChange={(e) => onChangeProp(field.path, e.target.value)}
                    placeholder={field.placeholder ?? '输入文本即时联动画面'} />
                )}
              </label>
            );
          })}
        </div>
        {item.id===goldItem.id && <label className="veil-field"><span>上下蒙板浓度 <b>{String(inputProps.shade)}%</b></span>
          <input type="range" aria-label="上下蒙板浓度" min={0} max={100} step={1} value={Number(inputProps.shade)} onChange={e=>onChangeProp("shade",Number(e.target.value))}/>
          <small>100% 为原版浓度 · 修改自动保存在本浏览器</small>
        </label>}
        {item.id===goldItem.id && <GoldFiles props={inputProps} aspect={aspect}/>}
      </div>

      {item.motionTaxonomy && (
        <section className="vsk-panel-card" aria-label="组件选型">
          <div className="vsk-panel-title-row"><span className="vsk-panel-title">适用场景</span></div>
          <div className="vsk-spec-kv"><span>对象</span><span>{item.motionTaxonomy.component}</span></div>
          <div className="vsk-spec-kv"><span>触发</span><span>{item.motionTaxonomy.trigger}</span></div>
          <div className="vsk-spec-kv"><span>场景</span><span>{item.motionTaxonomy.scenario}</span></div>
          {item.layoutFamily && <div className="vsk-spec-kv"><span>布局家族</span><code>{item.layoutFamily}</code></div>}
          {item.visualJobs && <ul className="vsk-visual-jobs">{item.visualJobs.map(job => <li key={job}>{job}</li>)}</ul>}
        </section>
      )}

      {/* Card 3: Style Visual & Audio Specimen */}
      <div className="vsk-panel-card">
        <div className="vsk-panel-title-row">
          <span className="vsk-panel-title">
            <Palette size={15} />
            风格标本 · {style.name}
          </span>
          <code className="vsk-mono-mini">{style.id}</code>
        </div>

        <div className="vsk-swatch-grid">
          {swatches.map((s) => (
            <button
              key={s.name}
              type="button"
              className="vsk-swatch"
              onClick={() =>
                copyText(s.hex, () => {
                  setCopiedHex(s.hex);
                  window.setTimeout(() => setCopiedHex(null), 1200);
                })
              }
              title={`点击复制 ${s.hex}`}
            >
              <span className="vsk-swatch-dot" style={{ background: s.hex }} />
              <span className="vsk-swatch-meta">
                <strong>{s.name}</strong>
                <small>{copiedHex === s.hex ? '已复制' : s.hex}</small>
              </span>
            </button>
          ))}
        </div>

        <div className="vsk-audio-spec">
          <div className="vsk-audio-spec-head">
            <Volume2 size={14} />
            <span>配套配乐与混音基准</span>
          </div>
          <p>{style.audioBenchmark.bgmStyle}</p>
          <div className="vsk-spec-kv">
            <span>响度目标</span>
            <code>{style.audioBenchmark.targetRmsDbfs}</code>
          </div>
          <div className="vsk-spec-kv">
            <span>峰值上限</span>
            <code>{style.audioBenchmark.peakCeilingDbfs}</code>
          </div>
        </div>
      </div>
    </aside>
  );
};
