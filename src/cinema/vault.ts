import { staticFile } from 'remotion';
import manifest from '../../registry/assets.json';

let showcaseBase: string | undefined;
const knownFiles = new Map(manifest.map(asset => [asset.path.split('/').pop(), asset.path]));

// 只有 Vite 入口提供 BASE_URL。片场和命令行保留 Remotion 自己的静态目录。
export function setShowcaseAssetBase(base: string) {
  showcaseBase = base.endsWith('/') ? base : base + '/';
}

export function resolveVaultAsset(source: string): string {
  const packed = typeof window !== "undefined" && (window as any).__lanImages?.[source.split("/").pop()!];if(packed)return packed;
  if (/^(?:https?:|blob:|data:image\/|\/\/)/i.test(source)) return source;
  const relative = source.replace(/^\.\//, '').replace(/^\/?(?:public\/)?assets\/vault\//, 'assets/vault/');
  const path = knownFiles.get(relative) ?? relative;
  if (path.startsWith('/')) return path;
  return showcaseBase === undefined ? staticFile(path) : showcaseBase + path;
}
