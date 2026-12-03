import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const svg = readFileSync(new URL('../assets/banner.svg', import.meta.url), 'utf8');
const style = /<style>([\s\S]*?)<\/style>/.exec(svg)[1];
const beforeMedia = style.split('@media')[0];
const mediaPart = style.includes('@media') ? style.slice(style.indexOf('@media')) : '';

/** 元素 class 属性里真实出现的 token。 */
function usedClasses() {
  const out = new Set();
  for (const m of svg.matchAll(/\sclass="([^"]*)"/g)) {
    for (const token of m[1].split(/\s+/).filter(Boolean)) out.add(token);
  }
  return out;
}

/** @media (prefers-reduced-motion: reduce) 块里列出的选择器类名。 */
function reducedMotionClasses() {
  const block = /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\}/.exec(mediaPart);
  assert.ok(block, 'banner 应有 prefers-reduced-motion 降级块');
  const out = new Set();
  for (const m of block[1].matchAll(/\.([A-Za-z_][\w-]*)/g)) out.add(m[1]);
  return out;
}

/** 降级块之外、真正带 animation 的类名。 */
function animatedClasses() {
  const out = new Set();
  for (const m of beforeMedia.matchAll(/\.([A-Za-z_][\w-]*)\s*\{[^}]*animation:/g)) out.add(m[1]);
  return out;
}

test('banner 的 reduced-motion 选择器必须命中真实存在的类名', () => {
  const used = usedClasses();
  const reduced = reducedMotionClasses();
  assert.ok(reduced.size > 0, '降级块里应有选择器');
  for (const cls of reduced) {
    assert.ok(used.has(cls), '降级选择器 .' + cls + ' 在 SVG 里没有任何元素使用，降级从未生效');
  }
});

test('banner 里每个带动画的类都在 reduced-motion 降级块里', () => {
  const animated = animatedClasses();
  const reduced = reducedMotionClasses();
  assert.ok(animated.size > 0, 'banner 应至少有一个动画类');
  for (const cls of animated) {
    assert.ok(reduced.has(cls), '.' + cls + ' 有动画却没进 prefers-reduced-motion 降级块');
  }
});
