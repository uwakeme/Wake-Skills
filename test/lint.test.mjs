import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, cpSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

function fixtureRepo() {
  const root = mkdtempSync(join(tmpdir(), 'wake-skills-lint-'));
  for (const dir of ['docs', '.claude-plugin', 'alpha']) mkdirSync(join(root, dir));
  mkdirSync(join(root, 'alpha', '.claude-plugin'), { recursive: true });
  cpSync(join(repoRoot, 'scripts'), join(root, 'scripts'), { recursive: true });
  writeFileSync(join(root, '.claude-plugin', 'marketplace.json'), JSON.stringify({
    version: '1.0.0',
    plugins: [{
      name: 'alpha', source: './alpha', version: '1.0.0', category: 'design',
      description: 'Alpha', description_i18n: { 'zh-CN': 'Alpha' }, keywords: [],
    }],
  }));
  writeFileSync(join(root, 'alpha', 'SKILL.md'),
    '---\nname: alpha\ndescription: |\n  触发："测试"。\n---\n# alpha\n');
  writeFileSync(join(root, 'README.md'), '## 当前 skill\n\n### [alpha](./alpha) `v1.0.0`\n\n描述。\n');
  return root;
}

function runLint(root) {
  return spawnSync(process.execPath, [join(root, 'scripts', 'lint-skills.mjs')], { cwd: root, encoding: 'utf8' });
}

test('lint: plugin.json 写坏时报可读错误，不漏堆栈', (t) => {
  const root = fixtureRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, 'alpha', '.claude-plugin', 'plugin.json'), '{ 这不是 JSON');
  const r = runLint(root);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /plugin\.json 解析失败/);
  assert.ok(!/SyntaxError|at Object\./.test(r.stderr), '不该漏出堆栈：\n' + r.stderr);
});

test('lint: marketplace.json 写坏时报可读错误，不漏堆栈', (t) => {
  const root = fixtureRepo();
  t.after(() => rmSync(root, { recursive: true, force: true }));
  writeFileSync(join(root, '.claude-plugin', 'marketplace.json'), '{ 坏 JSON');
  const r = runLint(root);
  assert.equal(r.status, 1);
  assert.match(r.stderr, /marketplace\.json 解析失败/);
  assert.ok(!/SyntaxError|at Object\./.test(r.stderr), '不该漏出堆栈：\n' + r.stderr);
});
