import { useEffect, useRef, useState } from 'react';
import { Copy, Expand, X } from 'lucide-react';
import type { AssetMeta } from '../../../registry/schema';
import { getVideoStyle } from '../../styles';
import { resolveVaultAsset } from '../../cinema/vault';
import { copyText } from '../clipboard';

export function AssetGallery({ items, initialId, onDismiss }: { items: AssetMeta[]; initialId?: string; onDismiss: () => void }) {
  const [selected, setSelected] = useState<AssetMeta | undefined>();
  const [message, setMessage] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { setSelected(initialId ? items.find(item => item.id === initialId) : undefined); }, [initialId, items]);
  useEffect(() => {
    if (selected && !dialog.current?.open) dialog.current?.showModal();
    else if (!selected && dialog.current?.open) dialog.current.close();
  }, [selected]);
  async function copy(asset: AssetMeta) {
    const directive = ['请调用 video-style-kit，用登记素材装配镜头，并按 SHA-256 核对文件。',
      'asset_id: ' + asset.id, 'path: ' + asset.path, 'sha256: ' + asset.sha256, '用途: ' + asset.usage].join('\n');
    try {
      await copyText(directive);
      setMessage('已复制「' + asset.name + '」的复用指令');
    } catch { setMessage('浏览器未允许复制，请从素材详情选取路径与哈希。'); }
  }
  return <section className="vault-gallery" aria-label="素材沉淀库画廊">
    <header><div><div className="section-kicker">ASSET VAULT</div><h2>素材沉淀库</h2></div><span>{items.length} 张素材</span></header>
    <div className="vault-grid">{items.map(item => <article key={item.id} className="vault-card">
      <button className="vault-image" aria-label={'高清预览 ' + item.name} onClick={() => setSelected(item)}>
        <img src={resolveVaultAsset(item.path)} alt={item.name} /><Expand size={16} />
      </button>
      <div className="vault-info"><h3>{item.name}</h3><p>{item.styleTags.map(id => getVideoStyle(id).name).join(' · ')}</p>
        <details><summary>SHA-256</summary><code>{item.sha256}</code></details>
        <button className="vault-copy" onClick={() => copy(item)}><Copy size={13} />复制素材复用指令</button>
      </div>
    </article>)}</div>
    {!items.length && <p>当前题材没有登记素材。</p>}
    <div role="status" className="vault-feedback">{message}</div>
    <dialog ref={dialog} className="vault-lightbox" aria-label="素材高清预览" onClose={() => { setSelected(undefined); onDismiss(); }} onClick={e => {
      if (e.target === e.currentTarget) setSelected(undefined);
    }}>
      {selected && <div><header><h3>{selected.name}</h3><button aria-label="关闭高清预览" onClick={() => setSelected(undefined)}><X size={20} /></button></header>
        <img src={resolveVaultAsset(selected.path)} alt={selected.name} />
        <p>{selected.usage}</p><code>{selected.path}</code><code>SHA-256　{selected.sha256}</code>
        <button className="vault-copy" onClick={() => copy(selected)}><Copy size={13} />复制素材复用指令</button>
        <span role="status">{message}</span>
      </div>}
    </dialog>
  </section>;
}
