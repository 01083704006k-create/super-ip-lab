import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync} from 'node:fs';
import {basename, dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';
import test from 'node:test';
import {scanRepository} from './check-privacy.mjs';

function fixture(t) {
  const testArea = fileURLToPath(new URL('../.qa/tests/', import.meta.url));
  mkdirSync(testArea, {recursive: true});
  const parent = realpathSync(testArea);
  const root = mkdtempSync(join(parent, 'vsk-privacy-'));
  t.after(() => {
    const target = realpathSync(root);
    assert.equal(dirname(target), parent);
    assert.ok(basename(target).startsWith('vsk-privacy-'));
    rmSync(target, {recursive: true, force: true});
  });
  function git(...args) {
    execFileSync('git', ['-C', root, ...args], {stdio: 'ignore'});
  }
  function write(name, content) {
    const path = join(root, name);
    mkdirSync(dirname(path), {recursive: true});
    writeFileSync(path, content);
  }
  git('init', '--quiet');
  return {git, write, scan: () => scanRepository(root)};
}

test('公开链接、依赖摘要、可移植路径与忽略的缓存可以发布', t => {
  const {scan, write} = fixture(t);
  write('.gitignore', 'node_modules/\nout/\n.qa/\n');
  write('readme.md', 'https://example.org/home/example\n~/.gemini/config/skills\n./src/example.ts\n');
  write('package-lock.json', JSON.stringify({integrity: 'sha512-A+/home/AAAAAA=='}));
  write('.github/workflows/check.yml', 'env:\n  API_KEY: ${{ secrets.API_KEY }}\n');
  write('.env.example', ['API_KEY=', '${DEMO_API_KEY}', '\n'].join(''));
  for (const directory of ['node_modules', 'out', '.qa']) write(`${directory}/secret.key`, 'x');
  assert.deepEqual(scan(), {files: 5, findings: []});
});

test('文档、隐藏文件、锁文件和已跟踪的忽略文件均受检查，报告隐藏凭据内容', t => {
  const {git, scan, write} = fixture(t);
  const id = ['o', 'u_', 'ab'.repeat(16)].join('');
  const fakeKey = ['gh', 'p_', 'ab'.repeat(18)].join('');
  const windowsPath = 'X' + ':' + ['', 'synthetic-user', 'data'].join('\\');
  const networkPath = String.fromCharCode(92).repeat(2) + ['server', 'share', 'file'].join('\\');
  const homePath = ['', 'home', 'synthetic-user', 'test'].join('/');
  write('.gitignore', '*.bak\n');
  write('notes.md', ['标题', windowsPath, networkPath].join('\n'));
  write('.hidden/entry', id);
  write('contact.md', ['private-user', 'example.test'].join('@'));
  write('package-lock.json', JSON.stringify({unrelated: homePath}));
  write('tracked.bak', fakeKey);
  git('add', '-f', '--', 'tracked.bak');
  write(`${fakeKey}.txt`, '');
  write('utf16.txt', Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(homePath, 'utf16le')]));
  write('config.ini', ['app_', 'secret=', 'a'.repeat(30)].join(''));
  write('secrets/.env.local', '');
  write('tools/voice.pth', '');
  const {findings} = scan();
  for (const file of ['.hidden/entry', 'contact.md', 'notes.md', 'package-lock.json', 'tracked.bak', 'utf16.txt', 'config.ini', 'secrets/.env.local', 'tools/voice.pth', '[敏感文件名]']) {
    assert.ok(findings.some(x => x.file === file), file);
  }
  assert.deepEqual(findings.filter(x => x.file === 'notes.md').map(x => x.line), [2, 3]);
  const logged = JSON.stringify(findings);
  for (const privateText of [id, fakeKey, windowsPath, homePath, networkPath]) assert.ok(!logged.includes(privateText));
});

test('工作区修正后仍可检出暂存版本中的凭据', t => {
  const {git, scan, write} = fixture(t);
  write('demo.md', ['Bearer', 'z'.repeat(36)].join(' '));
  git('add', '--', 'demo.md');
  write('demo.md', 'public');
  const {findings} = scan();
  assert.deepEqual(findings.map(x => [x.file, x.version, x.issue]), [['demo.md', '暂存区', '凭据或认证材料']]);
});

test('媒体再分发许可绑定文件内容，暂存清单也必须匹配', t => {
  const {git, scan, write} = fixture(t);
  const path = 'assets/demo.wav';
  const bytes = Buffer.from('RIFF0000WAVEdemo');
  const row = {path, sha256: createHash('sha256').update(bytes).digest('hex'), source: 'https://example.org/public-demo', license: 'CC0-1.0', redistributable: true};
  write(path, bytes);
  write('renamed.data', bytes);
  assert.deepEqual(scan().findings.map(x => x.file), [path, 'renamed.data']);
  write('renamed.data', 'public');
  write('media-credits.json', JSON.stringify([row]));
  assert.equal(scan().findings.length, 0);
  git('add', '--', path);
  assert.ok(scan().findings.some(x => x.file === path && x.version === '暂存区'));
  git('add', '--', 'media-credits.json');
  assert.equal(scan().findings.length, 0);
  write('media-credits.json', JSON.stringify([{...row, redistributable: false}]));
  assert.ok(scan().findings.some(x => x.file === path && x.version === '工作区'));
  write('media-credits.json', JSON.stringify([row]));
  write(path, Buffer.concat([bytes, Buffer.from('modified')]));
  assert.ok(scan().findings.some(x => x.file === path && x.version === '工作区'));
});
