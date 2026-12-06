import assert from 'node:assert/strict';
import { readFile, readdir, realpath, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { readVault, withRegistryLock, writeAtomic } from './asset-vault.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const outputFile = path.join(root, 'registry', 'registry.json');

async function sourceFile(entry, prefix) {
  assert(typeof entry === 'string' && entry.startsWith(prefix)
    && !/[:\\?#\x00-\x1f]/.test(entry) && path.posix.normalize(entry) === entry, `非法源码路径：${entry}`);
  const actual = await realpath(path.join(root, entry));
  const relative = path.relative(root, actual).split(path.sep).join('/');
  assert(relative.startsWith(prefix) && (await stat(actual)).isFile(), `文件须位于 ${prefix}：${entry}`);
  return actual;
}

async function metadata(kind) {
  const base = `src/${kind}s/`;
  const contents = await readdir(path.join(root, base), { withFileTypes: true });
  const directories = contents.filter(entry => entry.isDirectory()).map(entry => entry.name).sort();
  return Promise.all(directories.map(async dir => {
    const entry = `${base}${dir}/meta.json`;
    const meta = JSON.parse(await readFile(await sourceFile(entry, `${base}${dir}/`), 'utf8'));
    assert.equal(meta.id, dir, `${entry} 的 ID 必须与目录名一致`);
    return meta;
  }));
}

async function styleEntry(meta, vite) {
  await sourceFile(meta.tokensEntry, `src/styles/${meta.id}/`);
  const module = await vite.ssrLoadModule(`/${meta.tokensEntry}`);
  const matches = Object.values(module).filter(value => value?.id === meta.id);
  assert.equal(matches.length, 1, `${meta.tokensEntry} 须精确导出一份 ${meta.id} 的 Token`);
  const [tokens] = matches;
  assert.equal(tokens.name, meta.name, `${meta.id} 的 Token 名和元数据不一致`);
  return {
    id: meta.id,
    kind: 'style',
    name: meta.name,
    summary: meta.tagline,
    forms: meta.suitableForms,
    topics: meta.suitableTopics,
    formats: meta.formats,
    entry: meta.tokensEntry,
    defaultProps: { styleId: meta.id },
    tokensEntry: meta.tokensEntry,
    defaultTemplateId: meta.defaultTemplateId,
    swatches: meta.swatches,
    safeArea: tokens.safeArea,
    audioBenchmark: { ...tokens.audioBenchmark, sfxPack: meta.audioBenchmark?.sfxPack },
    coverGuideline: tokens.coverGuideline,
    semanticScale: tokens.semanticScale,
    motionSpec: tokens.motionSpec,
    surfaceMode: tokens.surfaceMode,
    glassOverlay: tokens.glassOverlay,
    vignetteCss: tokens.vignetteCss,
    defaultVaultAssets: tokens.defaultVaultAssets,
  };
}

export async function buildRegistry(candidate) {
  const vite = await createServer({
    root, configFile: false, logLevel: 'error',
    server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const [{ SHOWCASE_CATALOG }, { VIDEO_FORMATS, compositionId }, { validateRegistry }, styles, templates, assets] =
      await Promise.all([
        vite.ssrLoadModule('/src/showcase/catalog.tsx'),
        vite.ssrLoadModule('/registry/formats.ts'),
        vite.ssrLoadModule('/registry/schema.ts'),
        metadata('style'),
        metadata('template'),
        readVault(root),
      ]);
    const templateMeta = new Map(templates.map(meta => [meta.id, meta]));
    const data = {
      schemaVersion: 1, styles: await Promise.all(styles.map(meta => styleEntry(meta, vite))),
      templates: [], components: [], fx: [], assets: candidate ? [...assets, candidate] : assets,
    };
    const formats = Object.keys(VIDEO_FORMATS);
    for (const item of SHOWCASE_CATALOG) {
      assert(['component', 'template', 'fx'].includes(item.kind), `${item.id} 的展示条目类型无效`);
      assert.equal(typeof item.component, 'function', `${item.id} 缺少展示组件`);
      const entry = {
        id: item.id, kind: item.kind, name: item.name, summary: item.summary,
        forms: item.forms, topics: item.topics, formats, entry: item.entryPath,
        defaultProps: item.defaultProps, styleId: item.defaultProps?.styleId,
        fps: item.fps, durationInFrames: item.durationInFrames,
        compositionIds: Object.fromEntries(formats.map(format => [format, compositionId(item.id, format)])),
        editableFields: item.editableFields,
        ...(item.styleEdition && { styleEdition: item.styleEdition }),
        motionTaxonomy: item.motionTaxonomy,
        visualJobs: item.visualJobs,
        layoutFamily: item.layoutFamily,
        requiredMedia: item.requiredMedia,
        antiPatterns: item.antiPatterns,
        ...(item.chapters && { chapters: item.chapters }),
      };
      if (item.kind === 'template') {
        const meta = templateMeta.get(item.id);
        assert(meta, `展示模板 ${item.id} 缺少 meta.json`);
        for (const key of ['kind', 'entry', 'styleId', 'fps', 'durationInFrames', 'forms', 'topics']) {
          assert.deepEqual(meta[key], entry[key], `${item.id} 的 ${key} 在 meta.json 和展示台不一致`);
        }
        data.templates.push({ ...entry, formats: meta.formats, componentIds: meta.components,
          ...(meta.fx && { fxIds: meta.fx }) });
        templateMeta.delete(item.id);
      } else {
        (item.kind === 'fx' ? data.fx : data.components).push(entry);
      }
    }
    assert.equal(templateMeta.size, 0, `模板尚未接入展示台：${[...templateMeta.keys()].join(', ')}`);
    validateRegistry(data);
    await Promise.all([...data.templates, ...data.components, ...data.fx].map(item =>
      sourceFile(item.entry, item.kind === 'template' ? `src/templates/${item.id}/` : 'src/components/')));
    return data;
  } finally {
    await vite.close();
  }
}

export async function publishRegistry(data, checkOnly = false) {
  const content = JSON.stringify(data, null, 2) + '\n';
  const previous = await readFile(outputFile, 'utf8').catch(error => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (previous?.replace(/\r\n/g, '\n') !== content) {
    assert(!checkOnly, 'registry/registry.json 缺失或过期，请执行 npm run build-registry');
    await writeAtomic(outputFile, content);
  }
}

async function main(args) {
  assert(args.length === 0 || (args.length === 1 && args[0] === '--check'),
    '用法：node scripts/build-registry.mjs [--check]');
  const checkOnly = args.includes('--check');
  const verify = async () => {
    const data = await buildRegistry();
    await publishRegistry(data, checkOnly);
    console.log(`注册表已校验：${data.styles.length} 套风格、${data.templates.length} 套模板、${data.components.length} 个组件、${data.fx.length} 个特效、${data.assets.length} 个素材`);
  };
  if (checkOnly) await verify();
  else await withRegistryLock(root, verify);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main(process.argv.slice(2)).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
