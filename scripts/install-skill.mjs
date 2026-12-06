import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, open, readFile, realpath, rename, unlink } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));
const files = ['SKILL.md', 'scripts/query-registry.mjs'];
const marker = '.video-style-kit-install.json';
const targets = ['.gemini/config/skills/video-style-kit', '.codex/skills/video-style-kit', '.claude/skills/video-style-kit'];
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex');

// 所有读写位置来自固定清单。逐级检查目录，避免通过已存在的符号链接或联接写出安装目录。
async function checkedFile(base, relativeName) {
  let current = base;
  const parts = relativeName.split('/');
  for (const [index, name] of parts.entries()) {
    current = path.join(current, name);
    let status;
    try {
      status = await lstat(current);
    } catch (error) {
      if (error.code === 'ENOENT') return null;
      throw error;
    }
    if (status.isSymbolicLink()) throw new Error('发现链接，停止安装：' + current);
    if (index < parts.length - 1 ? !status.isDirectory() : !status.isFile()) {
      throw new Error('目标路径类型不符：' + current);
    }
  }
  return readFile(current);
}

function readMarker(bytes, target) {
  if (bytes === null) return {};
  try {
    const info = JSON.parse(bytes);
    if (info.name === 'video-style-kit' && info.version === 1
      && typeof info.repositoryRoot === 'string' && path.isAbsolute(info.repositoryRoot)
      && Object.keys(info.files).length === files.length
      && files.every((file) => /^[0-9a-f]{64}$/.test(info.files[file]))) {
      return info.files;
    }
  } catch {
    // 同名的未知文件没有提供接管目录的依据。
  }
  throw new Error('无法识别现有安装记录，请先保留并核对文件：' + target + '/' + marker);
}

function contains(parent, child) {
  const relative = path.relative(parent, child);
  return relative === '' || (relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative));
}

async function planInstallation(home, repositoryRoot) {
  const pkg = await checkedFile(repositoryRoot, 'package.json');
  if (!pkg || !['video-style-kit', 'video-style-kit-community'].includes(JSON.parse(pkg).name)) throw new Error('安装脚本缺少对应的源码仓库。');
  const source = new Map();
  for (const name of files) {
    const bytes = await checkedFile(repositoryRoot, 'skills/video-style-kit/' + name);
    if (bytes === null) throw new Error('技能源码缺失：' + name);
    source.set(name, bytes);
  }
  const registry = await checkedFile(repositoryRoot, 'registry/registry.json');
  if (!registry || JSON.parse(registry).schemaVersion !== 1) {
    throw new Error('请先在源码仓库执行 npm run build-registry。');
  }
  const hashes = Object.fromEntries([...source].map(([name, bytes]) => [name, digest(bytes)]));
  const nextMarker = { name: 'video-style-kit', version: 1, repositoryRoot, files: hashes };
  const markerBytes = Buffer.from(JSON.stringify(nextMarker, null, 2) + '\n');

  const plan = [];
  for (const target of targets) {
    const absolute = path.join(home, target);
    if (contains(repositoryRoot, absolute) || contains(absolute, repositoryRoot)) {
      throw new Error('源码与技能安装目录不能重叠：' + target);
    }
    const markerPath = target + '/' + marker;
    const previousMarker = await checkedFile(home, markerPath);
    const ownedHashes = readMarker(previousMarker, target);
    for (const [name, bytes] of source) {
      const destination = target + '/' + name;
      const existing = await checkedFile(home, destination);
      if (existing?.equals(bytes)) continue;
      if (existing !== null && digest(existing) !== ownedHashes[name]) {
        throw new Error('已有文件包含本地改动或来自其他安装，请先核对：' + destination);
      }
      plan.push({ destination, bytes, existing });
    }
    // 文件全部更新后再记账。写到一半的安装可以从同一版本安全重跑。
    if (!previousMarker?.equals(markerBytes)) {
      plan.push({ destination: markerPath, bytes: markerBytes, existing: previousMarker });
    }
  }
  return plan;
}

async function applyFile(home, { destination, bytes, existing }) {
  const target = path.join(home, destination);
  await checkedFile(home, destination);
  await mkdir(path.dirname(target), { recursive: true });
  const temporary = path.join(path.dirname(target), '.video-style-kit-' + randomUUID() + '.tmp');
  const handle = await open(temporary, 'wx', 0o600);
  try {
    try {
      await handle.writeFile(bytes);
    } finally {
      await handle.close();
    }
    const current = await checkedFile(home, destination);
    if (existing === null ? current !== null : !current?.equals(existing)) {
      throw new Error('预检后目标文件已发生变化，停止安装：' + destination);
    }
    await rename(temporary, target);
  } catch (error) {
    await unlink(temporary);
    throw error;
  }
}

async function run() {
  const { values } = parseArgs({
    options: { 'dry-run': { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
  });
  if (values.help) {
    console.log('node scripts/install-skill.mjs [--dry-run]\n预览或同步 Codex 与 Gemini 的 video-style-kit 技能。');
    return;
  }
  const home = await realpath(homedir());
  const repositoryRoot = await realpath(root);
  const lock = path.join(home, '.video-style-kit-install.lock');
  let lockHandle;
  if (!values['dry-run']) {
    try {
      lockHandle = await open(lock, 'wx', 0o600);
    } catch (error) {
      if (error.code === 'EEXIST') {
        throw new Error('另一次安装仍持有安装锁。若已异常中断，请确认进程退出后清理 ' + lock);
      }
      throw error;
    }
  }
  try {
    const plan = await planInstallation(home, repositoryRoot);
    for (const entry of plan) {
      if (!values['dry-run']) await applyFile(home, entry);
      const action = entry.existing === null ? '新增' : '更新';
      console.log(action + ' ~/' + entry.destination);
    }
    if (!plan.length) console.log('两个安装目录均已同步。');
    if (values['dry-run']) console.log('预演结束，未写入文件。');
  } finally {
    if (lockHandle) {
      await lockHandle.close();
      await unlink(lock);
    }
  }
}

run().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
