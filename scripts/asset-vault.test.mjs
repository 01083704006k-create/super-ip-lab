import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, realpath, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkAssetMetadata, hashBytes, inspectImage, readVault } from './asset-vault.mjs';

const source = await realpath(fileURLToPath(new URL('../', import.meta.url)));
const seeds = ['warm-workstation-3d', 'warm-cloud-local-3d', 'warm-dual-engine-3d',
  'warm-verified-shield-3d', 'dark-mobile-studio', 'dark-cinema-desk'];
const query = 'skills/video-style-kit/scripts/query-registry.mjs';

function run(root, file, ...args) {
  const result = spawnSync(process.execPath, [path.join(root, file), ...args], {
    cwd: root, encoding: 'utf8', maxBuffer: 8 * 1024 * 1024, windowsHide: true,
  });
  assert.ifError(result.error);
  return result;
}

async function fixture(t) {
  const parent = path.join(source, '.qa', 'tests');
  await mkdir(parent, { recursive: true });
  const base = await mkdtemp(path.join(parent, 'vault-'));
  t.after(async () => {
    const target = await realpath(base);
    assert.equal(path.dirname(target), await realpath(parent));
    assert(path.basename(target).startsWith('vault-'));
    await rm(target, { recursive: true, force: true });
  });
  const root = path.join(base, 'repository');
  await mkdir(path.join(root, 'scripts'), { recursive: true });
  for (const name of ['src', 'registry', 'public', 'skills', 'package.json', 'scripts/build-registry.mjs',
    'scripts/check-privacy.mjs', 'scripts/asset-vault.mjs', 'scripts/promote-asset.mjs']) {
    await cp(path.join(source, name), path.join(root, name), { recursive: true,
      filter: filename => !filename.endsWith('.lock') && !filename.endsWith('.tmp') });
  }
  const file = path.join(base, 'candidate.JPEG');
  await cp(path.join(root, 'public/assets/vault/warm-workstation-3d.jpg'), file);
  const id = 'approved-test-workstation';
  const promote = (...extra) => run(root, 'scripts/promote-asset.mjs', '--file', file, '--id', id,
    '--name', '任务工作台', '--styles', 'lange-warm-paper,spatial-canvas', '--topics', 'AI 工具教程,本地工作区',
    '--usage', '连续运镜收尾的实物回执', ...extra);
  const manifest = path.join(root, 'registry/assets.json');
  const snapshot = path.join(root, 'registry/registry.json');
  const vault = path.join(root, 'public/assets/vault');
  return { root, file, id, promote, manifest, snapshot, vault };
}

test('六张首批素材均能通过实际内容校验，登记路径可移植', async () => {
  const assets = await readVault(source);
  for (const id of seeds) {
    const item = assets.find(row => row.id === id);
    assert(item);
    assert.equal(item.path, 'assets/vault/' + id + '.jpg');
    assert.equal(item.redistributable, true);
    assert.equal(item.kind, 'asset');
  }
});

test('素材预演不落盘；采纳后导入、重建、按 ID 回读，重复 ID 不覆盖', async t => {
  const { root, file, id, promote, manifest, snapshot, vault } = await fixture(t);
  const before = await Promise.all([readFile(manifest), readFile(snapshot), readdir(vault)]);
  const dry = promote('--dry-run');
  assert.equal(dry.status, 0, dry.stderr);
  const plan = JSON.parse(dry.stdout);
  assert.equal(plan.dryRun, true);
  assert.equal(plan.asset.sha256, hashBytes(await readFile(file)));
  assert(!dry.stdout.includes(file));
  assert.deepEqual(await Promise.all([readFile(manifest), readFile(snapshot), readdir(vault)]), before);
  const png = path.join(path.dirname(file), 'pixel.png');
  await writeFile(png, Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'));
  const pngPlan = run(root, 'scripts/promote-asset.mjs', '--file', png, '--id', 'test-pixel',
    '--name', '透明像素', '--styles', 'crisp-violet', '--topics', '测试', '--usage', '解码检查', '--dry-run');
  assert.equal(pngPlan.status, 0, pngPlan.stderr);
  assert.equal(JSON.parse(pngPlan.stdout).asset.path, 'assets/vault/test-pixel.png');

  const actual = promote();
  assert.equal(actual.status, 0, actual.stderr);
  const { asset } = JSON.parse(actual.stdout);
  assert.deepEqual(asset, plan.asset);
  assert.deepEqual(await readFile(path.join(vault, id + '.jpg')), await readFile(file));
  assert.deepEqual(JSON.parse(await readFile(manifest)).find(row => row.id === id), asset);
  assert.deepEqual(JSON.parse(await readFile(snapshot)).assets.find(row => row.id === id), asset);
  assert.equal(run(root, 'scripts/build-registry.mjs', '--check').status, 0);
  const exact = run(root, query, '--asset-id', id);
  assert.equal(exact.status, 0, exact.stderr);
  assert.equal(JSON.parse(exact.stdout).assets[0].sha256, asset.sha256);
  await cp(path.join(vault, 'dark-mobile-studio.jpg'), file);
  const duplicate = promote();
  assert.notEqual(duplicate.status, 0);
  assert.match(duplicate.stderr, /重复的 ID/);
  assert.equal(JSON.parse(await readFile(manifest)).filter(row => row.id === id).length, 1);
  assert.equal(hashBytes(await readFile(path.join(vault, id + '.jpg'))), asset.sha256);

  await writeFile(path.join(vault, id + '.jpg'), Buffer.concat([await readFile(file), Buffer.from([0])]));
  assert.match(run(root, 'scripts/build-registry.mjs', '--check').stderr, /SHA-256/);
  assert.match(run(root, query, '--asset-id', id).stderr, /SHA-256/);
});

test('登记拒绝私密元数据与伪图，清单写入失败可回滚并重试', async t => {
  const { root, file, id, promote, manifest, snapshot, vault } = await fixture(t);
  const original = await readFile(manifest);
  const fakeKey = ['gh', 'p_', 'a'.repeat(35)].join('');
  const examples = [file, fakeKey, 'https://example.org/sample?' + ['access', 'token'].join('_') + '=abcd'];
  for (const value of examples) {
    const rejected = promote('--origin', value);
    assert.notEqual(rejected.status, 0);
    assert.match(rejected.stderr, /隐私/);
    assert(!rejected.stderr.includes(value));
  }
  assert.throws(() => checkAssetMetadata({ localSource: file }), /公开字段/);
  const image = await readFile(file);
  assert.throws(() => inspectImage(image, 'sample.png'), /实际格式/);
  const payload = Buffer.from(fakeKey);
  const marker = Buffer.from([255, 254, 0, payload.length + 2]);
  assert.throws(() => inspectImage(Buffer.concat([image.subarray(0, 2), marker, payload, image.subarray(2)]), 'sample.jpg'), /敏感/);
  await writeFile(file, Buffer.from([255, 216, 255, 217]));
  assert.match(promote('--dry-run').stderr, /解码/);
  await writeFile(file, image);

  const lock = path.join(root, 'registry', '.asset-vault.lock');
  await writeFile(lock, 'busy');
  assert.match(promote().stderr, /另一进程/);
  assert.equal(await readFile(lock, 'utf8'), 'busy');
  await rm(lock);
  // 用不可替换的目标模拟快照落盘失败，确认源清单与素材同时回滚。
  const backup = snapshot + '.saved';
  await rename(snapshot, backup);
  await mkdir(snapshot);
  assert.notEqual(promote().status, 0);
  assert.deepEqual(await readFile(manifest), original);
  assert(!(await readdir(vault)).includes(id + '.jpg'));
  await rmdir(snapshot);
  await rename(backup, snapshot);
  assert.equal(promote().status, 0);
});

test('综合检索对五组结果给出理由，按特效或已登记画风筛选素材', () => {
  const ask = (...args) => run(source, query, ...args);
  const all = ask('--topic', 'AI 工具');
  assert.equal(all.status, 0, all.stderr);
  for (const key of ['styles', 'templates', 'components', 'fx', 'assets']) {
    const items = JSON.parse(all.stdout)[key];
    assert(items.length, key);
    assert(items.every(item => item.matchReasons.some(reason => reason.field === 'topic')));
  }
  const focus = ask('--kind', 'fx', '--query', '转焦');
  assert.equal(focus.status, 0, focus.stderr);
  assert(JSON.parse(focus.stdout).fx.some(item => item.id === 'fx-rack-focus-glass'));
  const subset = ask('--kind', 'asset', '--style-id', 'obsidian-glass', '--query', '手机', '--format', '9:16');
  assert.equal(subset.status, 0, subset.stderr);
  const output = JSON.parse(subset.stdout);
  assert.deepEqual(output.fx, []);
  assert(output.assets.some(item => item.id === 'dark-mobile-studio'));
  assert(output.assets.every(item => item.matchReasons.some(reason => reason.field === 'styleTags')
    && item.matchReasons.some(reason => reason.field === 'cropFormat')));
  const exact = ask('--fx-id', 'fx-rack-focus-glass', '--asset-id', 'dark-cinema-desk');
  assert.equal(exact.status, 0, exact.stderr);
  assert.equal(JSON.parse(exact.stdout).fx[0].kind, 'fx');
  assert.equal(ask('--kind', 'misspelled').status, 2);
});
