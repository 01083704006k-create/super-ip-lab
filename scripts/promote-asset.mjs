import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { open, readFile, realpath, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { RenderInternals } from '@remotion/renderer';
import { checkAssetMetadata, hashBytes, inspectImage, withRegistryLock, writeAtomic } from './asset-vault.mjs';
import { buildRegistry, publishRegistry } from './build-registry.mjs';

const root = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const usage = [
  'node scripts/promote-asset.mjs --file FILE --id ID --name 名称 --styles 画风,画风 --topics 题材,题材 --usage 用途 [--origin 来源] [--dry-run]',
  '仅将已采纳、已核对画面隐私且有权公开再分发的 JPEG/PNG 加入素材库。实际入库即声明具备该授权。',
  '--dry-run 会解码图片、检查哈希、元数据和注册表，返回拟发布的记录。',
].join('\n');

function csv(value) {
  const tags = value.split(/[,，]/).map(part => part.trim());
  assert(tags.every(Boolean), '标签列表含空值');
  return [...new Set(tags)];
}

function decodeFrame(bytes, ext) {
  // 与发布工程共用 Remotion 自带的解码器，检查确实能输出一个像素，避免只验魔数。
  const ffmpeg = RenderInternals.getExecutablePath({ type: 'ffmpeg', logLevel: 'error', indent: false });
  const result = spawnSync(ffmpeg, [
    '-nostdin', '-v', 'error', '-xerror', '-err_detect', 'explode',
    '-f', 'image2pipe', '-c:v', ext === 'jpg' ? 'mjpeg' : 'png', '-i', 'pipe:0',
    '-frames:v', '1', '-vf', 'scale=1:1', '-c:v', 'png', '-f', 'image2pipe', 'pipe:1',
  ], { input: bytes, windowsHide: true });
  assert(!result.error && result.status === 0 && result.stdout?.subarray(1, 4).toString() === 'PNG',
    '图片无法完整解码，请确认格式和文件完整性');
}

async function main() {
  const { values, tokens } = parseArgs({
    tokens: true, options: {
      file: { type: 'string' }, id: { type: 'string' }, name: { type: 'string' },
      styles: { type: 'string' }, topics: { type: 'string' }, usage: { type: 'string' },
      origin: { type: 'string' }, 'dry-run': { type: 'boolean' }, help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) return console.log(usage);
  assert(new Set(tokens.map(token => token.name)).size === tokens.length, '同一选项只能传入一次');
  for (const key of ['file', 'id', 'name', 'styles', 'topics', 'usage']) {
    assert(values[key]?.trim(), '缺少 --' + key);
  }
  const bytes = await readFile(values.file).catch(() => { throw new Error('--file 指定的图片无法读取'); });
  const ext = inspectImage(bytes, values.file);
  const entry = {
    id: values.id, name: values.name.trim(), path: 'assets/vault/' + values.id + '.' + ext,
    sha256: hashBytes(bytes), kind: 'asset', styleTags: csv(values.styles), topics: csv(values.topics),
    usage: values.usage.trim(), origin: (values.origin ?? '创作者提供的授权素材').trim(), redistributable: true,
  };
  checkAssetMetadata(entry);
  decodeFrame(bytes, ext);

  if (values['dry-run']) {
    await buildRegistry(entry);
    return console.log(JSON.stringify({ dryRun: true, asset: entry }, null, 2));
  }
  await withRegistryLock(root, async () => {
    const data = await buildRegistry(entry);
    const manifest = path.join(root, 'registry', 'assets.json');
    const previous = await readFile(manifest);
    const destination = path.join(root, 'public', entry.path);
    const image = await open(destination, 'wx');
    let manifestUpdated = false;
    try {
      try {
        await image.writeFile(bytes);
      } finally {
        await image.close();
      }
      assert.equal(hashBytes(await readFile(destination)), entry.sha256, '入库图片回读 SHA-256 不一致');
      await writeAtomic(manifest, JSON.stringify(data.assets, null, 2) + '\n');
      manifestUpdated = true;
      // 按正式构建入口重新读取已写入文件，最后一次原子替换才让新快照生效。
      await publishRegistry(await buildRegistry());
    } catch (error) {
      if (manifestUpdated) await writeAtomic(manifest, previous);
      await rm(destination, { force: true });
      throw error;
    }
  });
  console.log(JSON.stringify({ dryRun: false, asset: entry }, null, 2));
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
