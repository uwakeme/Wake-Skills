import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, cpSync, writeFileSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repoRoot = join(fileURLToPath(new URL('..', import.meta.url)));

function git(cwd, args) {
  const r = spawnSync('git', args, {
    cwd,
    encoding: 'utf8',
    env: {
      ...process.env,
      GIT_CONFIG_NOSYSTEM: '1',
      GIT_CONFIG_GLOBAL: join(cwd, '.missing-global-gitconfig'),
    },
  });
  assert.equal(r.status, 0, `git ${args.join(' ')} 失败：\n${r.stdout}\n${r.stderr}`);
  return r.stdout.trim();
}

test('pre-commit 从暂存快照构建，不把未暂存手写内容带进提交', (t) => {
  const root = mkdtempSync(join(tmpdir(), 'wake-skills-hook-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  for (const dir of ['docs', '.claude-plugin', 'alpha']) mkdirSync(join(root, dir));
  cpSync(join(repoRoot, 'scripts'), join(root, 'scripts'), { recursive: true });
  cpSync(join(repoRoot, '.githooks'), join(root, '.githooks'), { recursive: true });

  writeFileSync(join(root, '.claude-plugin', 'marketplace.json'), JSON.stringify({
    version: '1.0.0',
    plugins: [{
      name: 'alpha', source: './alpha', version: '1.0.0', category: 'design',
      description: 'Alpha', description_i18n: { 'zh-CN': 'Alpha' }, keywords: [],
    }],
  }));
  writeFileSync(join(root, 'alpha', 'SKILL.md'),
    '---\nname: alpha\ndescription: |\n  触发："暂存触发"。\n---\n# alpha\n');
  writeFileSync(join(root, 'README.md'),
    '## 当前 skill\n\n### [alpha](./alpha) `v0.1.0`\n\n暂存手写描述。\n\n## 安装\n');
  writeFileSync(join(root, 'docs', 'skills.json'), '{}\n');
  writeFileSync(join(root, 'docs', 'index.html'), [
    '<html><body>',
    '<!-- auto:meta:count:begin -->',
    '0 个技能',
    '<!-- auto:meta:count:end -->',
    '<span id="hero-skill-count">0 skills</span><span id="hero-version">v0.0.0</span>',
    '<span id="fm-skill-count">0</span><span id="fm-version">0.0.0</span>',
    '<div id="skill-list"></div>',
    '<script type="application/json" id="skill-data"></script>',
    '</body></html>',
    '',
  ].join('\n'));

  git(root, ['init', '-q']);
  git(root, ['add', '.']);
  writeFileSync(join(root, 'README.md'),
    readFileSync(join(root, 'README.md'), 'utf8') + '\nUNSTAGED-SECRET\n');
  writeFileSync(join(root, 'alpha', 'SKILL.md'),
    readFileSync(join(root, 'alpha', 'SKILL.md'), 'utf8').replace('暂存触发', '未暂存触发'));

  git(root, [
    '-c', 'core.hooksPath=.githooks',
    '-c', 'user.name=Hook Test', '-c', 'user.email=hook@example.invalid',
    'commit', '-q', '-m', 'test: staged snapshot',
  ]);

  const committedReadme = git(root, ['show', 'HEAD:README.md']);
  const committedSkill = git(root, ['show', 'HEAD:alpha/SKILL.md']);
  assert.ok(committedReadme.includes('暂存手写描述'));
  assert.ok(committedReadme.includes('触发词：`暂存触发`。'), '生成物应来自暂存区 SKILL.md');
  assert.ok(!committedReadme.includes('UNSTAGED-SECRET'), '未暂存 README 内容不得进入提交');
  assert.ok(committedSkill.includes('暂存触发') && !committedSkill.includes('未暂存触发'));
  assert.ok(readFileSync(join(root, 'README.md'), 'utf8').includes('UNSTAGED-SECRET'),
    '钩子不得改写有未暂存改动的工作区文件');
  assert.equal(git(root, ['diff', '--name-only', '--', 'docs/index.html', 'docs/skills.json']), '',
    '原本干净的生成物应与新提交同步，不能反转为未提交修改');
  assert.ok(!readdirSync(root).some((name) => name.startsWith('.pre-commit.')),
    '临时快照目录必须清理');
});
