import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {lstatSync, readFileSync, readlinkSync} from 'node:fs';
import {dirname, join, posix, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const creditsFile = 'media-credits.json';
const generated = /(?:^|\/)(?:\.git|node_modules|dist|out|\.qa|\.cache)(?:\/|$)/;
const media = /\.(?:mp[234]|m4[abpv]|mov|webm|mkv|avi|wav|wave|flac|ogg|og[av]|opus|aac|aiff?|amr|wma|mpeg|mpg|vob|caf|ac3|alac)$/i;
const privateAsset = /\.(?:safetensors|ckpt|onnx|pth?|tflite|gguf|pkl|np[yz]|safetensor|voiceprint|ppk|p12|pfx|keystore|jks|keytab|kdbx|sqlite3?|db|zip|7z|rar|tgz|gz|tar)$/i;
const sensitiveName = /^(?:\.env(?:\.(?!(?:example|sample|template)$).+)?|\.netrc|_netrc|id_(?:rsa|ed25519|ecdsa|dsa)|credentials\.json|service[-_]account.*\.json|cookies?\.(?:json|txt)|\.npmrc\.local)$/i;
const localPath = /(?<![\w+.-])[a-z]:[\\/]|(?:^|[\s"'`=(])\\{2,}[\w.-]+\\+[\w$.-]+|(?<![\w/.~:$}\]-])\/(?:Users|home|root|private|Volumes|mnt|media|tmp|opt|workspaces?|var|etc|usr|srv|Library|Applications)\/(?=[^\s"'`<>])|\bfile:\/{2,}/i;
const feishu = /\b(?:o[ucnmp]_|app_)[a-z\d]{16,}\b|\bcli_[a-z\d]{12,}\b|\b(?:img|file)_v[23]_[\w-]{16,}|\bhttps?:\/\/(?:[\w-]+\.)*(?:feishu\.cn|larksuite\.com)\/(?:open-apis\/bot\/v\d\/hook\/|(?:docx|docs|wiki|base|sheets|drive\/folder)\/)[\w-]{8,}/i;
const email = /\b[a-z\d][a-z\d._%+-]*@[a-z\d.-]+\.[a-z]{2,}\b/i;
const knownSecret = /-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|\b(?:gh[pousr]_[A-Za-z\d]{20,}|github_pat_[A-Za-z\d_]{20,}|glpat-[\w-]{20,}|npm_[A-Za-z\d]{20,}|sk-[A-Za-z\d_-]{20,}|(?:AKIA|ASIA)[A-Z\d]{16}|AIza[\w-]{35}|xox[baprs]-[A-Za-z\d-]{12,})\b|\bBearer\s+[A-Za-z\d._~+/=-]{12,}|\bhttps?:\/\/[^\s/@:]+:[^\s/@]+@/i;
const credential = /(?:^|[^\w])(?:app[_-]?secret|client[_-]?secret|(?:tenant|user|refresh|access)[_-]?token|api[_-]?key|passw(?:or)?d|_authToken)["']?\s*[:=]\s*["']?([\w.+/=!-]{8,})/gi;
const indirect = /^(?:process\.env\.|import\.meta\.env\.|secrets\.|env\.|os\.environ\b|undefined$|redacted$|example$|placeholder$)/i;

export function textIssue(line) {
  if (/^#!\s*\/usr\/bin\/env\s+[\w.-]+\s*$/.test(line)) return null;
  if (feishu.test(line)) return '飞书标识或私有资源链接';
  if (email.test(line)) return '邮箱地址';
  if (knownSecret.test(line)) return '凭据或认证材料';
  for (const [, literal] of line.matchAll(credential)) {
    if (!indirect.test(literal)) return '明文凭据赋值';
  }
  if (/\bdata:(?:video|audio)\/[\w.+-]+;base64,/i.test(line)) return '内嵌音视频缺少来源记录';
  // 网页路径与包完整性摘要中可能恰有本机目录名，不能据此报告本机路径。
  const paths = line.replace(/https?:\/\/[^\s"'`<>]+|\bsha(?:1|256|384|512)-[A-Za-z\d+/=_-]+/gi, '');
  if (localPath.test(paths)) return '本机绝对路径';
  return null;
}

function decode(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return bytes.subarray(2).toString('utf16le');
  if (bytes[0] === 0xfe && bytes[1] === 0xff && bytes.length % 2 === 0) {
    return Buffer.from(bytes.subarray(2)).swap16().toString('utf16le');
  }
  return bytes.toString('utf8');
}

function mediaSignature(bytes) {
  const header = bytes.toString('latin1', 0, 12);
  return /^(?:ID3|fLaC|OggS|RIFF....(?:WAVE|AVI )|FORM....AIFF)|^....ftyp(?!avif|avis|heic|mif1)/s.test(header);
}

function git(root, args) {
  return execFileSync('git', ['-C', root, ...args], {stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 128 * 1024 * 1024});
}

function records(data) {
  return data.toString('utf8').split('\0').filter(Boolean);
}

function workFile(root, name) {
  // 已跟踪的父目录可能在工作区被换成链接，不能经它读取仓库外的文件。
  let parent = root;
  for (const segment of name.split('/').slice(0, -1)) {
    parent = join(parent, segment);
    const directory = lstatSync(parent, {throwIfNoEntry: false});
    if (!directory) return null;
    if (directory.isSymbolicLink()) return {unsupported: true};
    if (!directory.isDirectory()) return null;
  }
  const path = join(root, name);
  const stat = lstatSync(path, {throwIfNoEntry: false});
  if (!stat) return null;
  if (stat.isSymbolicLink()) return {link: true, content: () => Buffer.from(readlinkSync(path))};
  if (!stat.isFile()) return {unsupported: true};
  return {content: () => readFileSync(path)};
}

function readCredits(file) {
  if (!file || file.link || file.unsupported) return [];
  const entries = JSON.parse(decode(file.content()));
  if (!Array.isArray(entries)) throw new Error('媒体来源清单应为数组');
  return entries;
}

function approved(entries, name, bytes) {
  const digest = createHash('sha256').update(bytes).digest('hex');
  return entries.some(entry => entry?.path === name && entry.sha256 === digest &&
    /^https:\/\/[^\s/]+\//i.test(entry.source) && typeof entry.license === 'string' &&
    entry.license.trim() && entry.redistributable === true);
}

export function scanRepository(root) {
  const paths = new Set(records(git(root, ['ls-files', '-z', '--cached', '--others', '--exclude-standard'])));
  const changed = new Set(records(git(root, ['diff', '--name-only', '-z', '--no-ext-diff'])));
  const staged = new Map(records(git(root, ['ls-files', '--stage', '-z'])).map(record => {
    const tab = record.indexOf('\t');
    const [mode, oid, stage] = record.slice(0, tab).split(' ');
    return [record.slice(tab + 1), {link: mode === '120000', unsupported: stage !== '0' || mode === '160000', content: () => git(root, ['cat-file', 'blob', oid])}];
  }));
  const findings = [];
  function report(name, issue, version, line) {
    // 路径本身可能带密钥或控制字符，只输出可安全展示的定位信息。
    const safeName = textIssue(name) || /[\x00-\x1f\x7f]/.test(name) ? '[敏感文件名]' : name;
    findings.push({file: safeName, issue, version, line});
  }
  function credits(file, version) {
    try {
      return readCredits(file);
    } catch {
      report(creditsFile, '媒体来源清单不可读取或格式错误', version);
      return [];
    }
  }
  const currentCredits = credits(paths.has(creditsFile) && workFile(root, creditsFile), '工作区');
  const stagedCredits = credits(staged.get(creditsFile), '暂存区');
  const creditsDiffer = changed.has(creditsFile) || (paths.has(creditsFile) && !staged.has(creditsFile));
  function inspect(name, file, entries, version) {
    if (!file) return;
    if (generated.test(name)) return report(name, '生成缓存已列入发布文件', version);
    const nameIssue = textIssue(name);
    if (nameIssue || sensitiveName.test(posix.basename(name)) || privateAsset.test(name)) {
      return report(name, nameIssue || '包含敏感文件、模型、数据库或归档包', version);
    }
    if (file.unsupported) return report(name, '无法审阅的文件类型或索引冲突', version);
    if (!file.link && media.test(name) && !entries.some(entry => entry?.path === name)) {
      return report(name, '音视频缺少匹配哈希、公开来源和再分发许可', version);
    }
    const bytes = file.content();
    if (file.link) {
      const target = bytes.toString('utf8').replaceAll('\\', '/');
      const resolved = posix.normalize(posix.join(posix.dirname(name), target));
      if (posix.isAbsolute(target) || /^[a-z]:/i.test(target) || resolved === '..' || resolved.startsWith('../') || generated.test(resolved)) {
        return report(name, '符号链接指向仓库外或生成目录', version);
      }
      return;
    }
    if (media.test(name) || mediaSignature(bytes)) {
      if (!approved(entries, name, bytes)) report(name, '音视频缺少匹配哈希、公开来源和再分发许可', version);
      return;
    }
    const content = decode(bytes);
    if (content.includes('\0')) {
      if (!/\.(?:png|jpe?g|gif|webp|avif|heic|ico|woff2?|[ot]tf)$/i.test(name)) {
        return report(name, '无法审阅的二进制文件', version);
      }
      // 图像、字体的压缩段不是文本，仅检查可读元数据，避免随机字节被当作路径。
      for (const value of content.matchAll(/[\x20-\x7e]{8,}/g)) {
        const issue = textIssue(value[0]);
        if (issue) return report(name, issue, version);
      }
      return;
    }
    const lines = content.split(/\r\n|[\r\n]/);
    for (let i = 0; i < lines.length; i++) {
      const issue = textIssue(lines[i]);
      if (issue) report(name, issue, version, i + 1);
    }
  }
  for (const name of paths) {
    inspect(name, workFile(root, name), currentCredits, '工作区');
    // 暂存版本可能仍含已从工作区删除的内容，来源清单也按相同版本核对。
    if (changed.has(name) || (creditsDiffer && media.test(name))) {
      inspect(name, staged.get(name), stagedCredits, '暂存区');
    }
  }
  return {files: paths.size, findings};
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const result = scanRepository(dirname(dirname(fileURLToPath(import.meta.url))));
    for (const {file, line, issue, version} of result.findings) {
      console.error(`${version} ${file}${line ? `:${line}` : ''}  ${issue}`);
    }
    if (result.findings.length) process.exitCode = 1;
    else console.log(`隐私检查通过，共核对 ${result.files} 个 Git 跟踪或未忽略文件。`);
  } catch {
    console.error('隐私检查未完成，请确认处于 Git 工作树且文件可读。');
    process.exitCode = 1;
  }
}
