import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { open, readFile, readdir, realpath, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { inflateSync } from 'node:zlib';
import { textIssue } from './check-privacy.mjs';

export const hashBytes = bytes => createHash('sha256').update(bytes).digest('hex');
const publicFields = ['id', 'name', 'path', 'sha256', 'kind', 'styleTags', 'topics', 'usage', 'origin', 'redistributable'];
const pngHeader = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

function publicText(value, field) {
  assert.equal(typeof value, 'string', field + ' 须为文本');
  let issue = textIssue(value);
  const linkPattern = /https?:\/\/[^\s"'<>]+/gi;
  const plain = value.replace(linkPattern, '');
  if (/[\x00-\x1f\x7f]|(?:^|[\s("'=])(?:\/|~[/\\]|\.{1,2}[/\\])\S|(?:^|[/\\])\.(?:ssh|aws|env)(?:[/\\.\s]|$)/i.test(plain)) {
    issue = '本机目录或控制字符';
  }
  for (const match of value.matchAll(linkPattern)) {
    const url = new URL(match[0]);
    if (url.username || url.password || [...url.searchParams].some(([key, content]) =>
      /auth|token|signature|credential|secret|(?:^|[-_])key(?:$|[-_])/i.test(key) || textIssue(content))) {
      issue = '带认证信息的链接';
    }
  }
  // 原文可能就是凭据，错误中只报告字段名和类别。
  assert(!issue, field + ' 含有隐私信息（' + issue + '）');
}

export function checkAssetMetadata(asset) {
  assert(asset && typeof asset === 'object' && !Array.isArray(asset), '素材条目须为对象');
  assert(Object.keys(asset).length === publicFields.length && publicFields.every(key => Object.hasOwn(asset, key)),
    '素材记录只允许公开字段');
  for (const key of ['id', 'name', 'usage', 'origin']) publicText(asset[key], key);
  for (const key of ['styleTags', 'topics']) {
    assert(Array.isArray(asset[key]) && asset[key].length, key + ' 不能为空');
    for (const value of asset[key]) publicText(value, key);
  }
  assert(typeof asset.id === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(asset.id), '素材 ID 须为 kebab-id');
  assert(asset.path === 'assets/vault/' + asset.id + '.jpg' || asset.path === 'assets/vault/' + asset.id + '.png',
    '素材路径须为素材库下使用同一 ID 的 JPG 或 PNG');
}

function checkEmbedded(payload) {
  for (const text of [payload.toString('utf8'), payload.toString('utf16le'), payload.toString('latin1')]) {
    const issue = textIssue(text);
    assert(!issue && !/GPSLatitude|GPSLongitude/i.test(text), '图片元数据含敏感信息，请导出脱敏副本');
  }
  const tiff = payload.subarray(payload.toString('latin1', 0, 6) === 'Exif\0\0' ? 6 : 0);
  const endian = tiff.toString('latin1', 0, 2);
  if (!['II', 'MM'].includes(endian) || tiff.length < 8) return;
  const u16 = offset => endian === 'II' ? tiff.readUInt16LE(offset) : tiff.readUInt16BE(offset);
  const u32 = offset => endian === 'II' ? tiff.readUInt32LE(offset) : tiff.readUInt32BE(offset);
  if (u16(2) !== 42) return;
  const ifd = u32(4);
  assert(ifd + 2 <= tiff.length, 'EXIF 目录损坏');
  const count = u16(ifd);
  assert(ifd + 2 + count * 12 <= tiff.length, 'EXIF 目录损坏');
  for (let i = 0; i < count; i++) {
    assert(u16(ifd + 2 + i * 12) !== 0x8825, '图片含 GPS 定位，请导出脱敏副本');
  }
}

function inspectJpeg(bytes) {
  let pos = 2;
  while (pos < bytes.length) {
    const start = bytes.indexOf(0xff, pos);
    assert(start >= 0, 'JPEG 缺少结束标志');
    pos = start + 1;
    while (bytes[pos] === 0xff) pos++;
    const marker = bytes[pos++];
    if (marker === 0xd9) {
      assert(pos === bytes.length, 'JPEG 含尾随数据');
      return;
    }
    if (marker === 0 || marker === 1 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    assert(pos + 2 <= bytes.length, 'JPEG 标记损坏');
    const length = bytes.readUInt16BE(pos);
    assert(length >= 2 && pos + length <= bytes.length, 'JPEG 分段损坏');
    if (marker === 0xfe || (marker >= 0xe0 && marker <= 0xef)) {
      checkEmbedded(bytes.subarray(pos + 2, pos + length));
    }
    pos += length;
  }
  throw new Error('JPEG 不完整');
}

function inspectPng(bytes) {
  let pos = 8;
  while (pos + 12 <= bytes.length) {
    const length = bytes.readUInt32BE(pos);
    const type = bytes.toString('latin1', pos + 4, pos + 8);
    const payload = bytes.subarray(pos + 8, pos + 8 + length);
    pos += length + 12;
    assert(pos <= bytes.length, 'PNG 数据块损坏');
    if (type === 'IEND') {
      assert(length === 0 && pos === bytes.length, 'PNG 含尾随数据');
      return;
    }
    if (type === 'eXIf' || type === 'tEXt') checkEmbedded(payload);
    if (type === 'zTXt' || type === 'iTXt') {
      const keyEnd = payload.indexOf(0);
      assert(keyEnd > 0, 'PNG 文本块损坏');
      checkEmbedded(payload.subarray(0, keyEnd));
      let offset = keyEnd + 2;
      const compressed = type === 'zTXt' || payload[keyEnd + 1] === 1;
      if (type === 'iTXt') {
        const languageEnd = payload.indexOf(0, offset + 1);
        const translatedEnd = languageEnd >= 0 ? payload.indexOf(0, languageEnd + 1) : -1;
        assert(translatedEnd >= 0, 'PNG 国际文本块损坏');
        checkEmbedded(payload.subarray(offset + 1, translatedEnd));
        offset = translatedEnd + 1;
      }
      const content = payload.subarray(offset);
      checkEmbedded(compressed ? inflateSync(content, { maxOutputLength: 16 * 1024 * 1024 }) : content);
    }
  }
  throw new Error('PNG 不完整');
}

export function inspectImage(bytes, file) {
  const extension = path.extname(file).toLowerCase();
  if (['.jpg', '.jpeg'].includes(extension) && bytes[0] === 0xff && bytes[1] === 0xd8) {
    inspectJpeg(bytes);
    return 'jpg';
  }
  if (extension === '.png' && bytes.subarray(0, 8).equals(pngHeader)) {
    inspectPng(bytes);
    return 'png';
  }
  throw new Error('仅接受扩展名与实际格式一致的 JPEG 或 PNG 图片');
}

export async function readVault(root) {
  const vault = path.join(root, 'public', 'assets', 'vault');
  assert.equal(await realpath(vault), vault, '素材目录不能通过链接指向其他位置');
  const manifest = path.join(root, 'registry', 'assets.json');
  assert.equal(await realpath(manifest), manifest, '素材清单不能是目录链接或文件链接');
  const assets = JSON.parse(await readFile(manifest, 'utf8'));
  assert(Array.isArray(assets), 'assets.json 须为素材数组');
  const files = await readdir(vault, { withFileTypes: true });
  assert(files.every(file => file.isFile()), '素材库只接收普通图片文件');
  const names = new Set(files.map(file => file.name));
  const listed = new Set();
  // 随素材库增长，依次核验原图，内存占用由最大单张图片决定。
  for (const asset of assets) {
    checkAssetMetadata(asset);
    const name = path.posix.basename(asset.path);
    assert(!listed.has(name), '素材路径重复：' + name);
    listed.add(name);
    assert(names.has(name), '缺少已登记素材：' + name);
    const bytes = await readFile(path.join(vault, name));
    assert(hashBytes(bytes) === asset.sha256, '素材 SHA-256 不一致：' + name);
    inspectImage(bytes, name);
  }
  assert(files.every(file => listed.has(file.name)), '素材库含未登记文件，请核对 assets.json');
  return assets;
}

export async function writeAtomic(file, content) {
  const temporary = file + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temporary, content, { flag: 'wx' });
    await rename(temporary, file);
  } finally {
    await rm(temporary, { force: true });
  }
}

export async function withRegistryLock(root, operation) {
  const directory = path.join(root, 'registry');
  assert.equal(await realpath(directory), directory, '注册表目录不能通过链接指向其他位置');
  const lock = path.join(directory, '.asset-vault.lock');
  const handle = await open(lock, 'wx').catch(error => {
    if (error.code === 'EEXIST') throw new Error('注册表正由另一进程更新，请稍后重试');
    throw error;
  });
  try {
    await handle.writeFile(String(process.pid));
    return await operation();
  } finally {
    await handle.close();
    await rm(lock);
  }
}
