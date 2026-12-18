import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8');
const page = read('index.html');
const prompt = page.match(/<textarea id="agent-command"[^>]*>([^<]+)<\/textarea>/)[1];

test('landing page offers both languages, the release and all three scenes', () => {
  const {version} = JSON.parse(read('extension/manifest.json'));
  const download = `https://github.com/JupiterGlimpse/wait-knit/releases/download/v${version}/wait-knit-${version}.zip`;
  assert.ok(page.includes(`href="${download}"`));
  for (const scene of ['knit', 'volcano', 'meadow']) {
    assert.ok(page.includes(`data-scene="${scene}"`));
  }
  for (const [,url] of page.matchAll(/(?:src|href)="([^"#]+)(?:#[^"]*)?"/g)) {
    if (!url.startsWith('https://')) assert.ok(read(url).length > 0);
  }
  assert.match(prompt, /releases\/latest/);
  assert.match(prompt, /gallery\.html/);
  assert.match(prompt, /Load unpacked/);
  assert.match(page, /<html lang="en">/);
  assert.match(page, /data-language="zh-CN"[^>]+>中文</);
  assert.match(page, /data-language="en"[^>]+>English</);
  assert.match(page, /An animation appears while ChatGPT, Gemini, or Claude is thinking\./);
  assert.doesNotMatch(page, /id="playback"|>Pause<|>暂停</);
});

test('the preview and agent prompt switch languages while the scene runs briefly', async () => {
  const makeNode = () => ({
    children: [],
    setAttribute(name, value) { this[name] = String(value); },
    getAttribute(name) { return this[name]; },
    appendChild(node) { node.parentNode = this; this.children.push(node); },
    insertBefore(node, sibling) {
      node.parentNode = this;
      this.children.splice(this.children.indexOf(sibling), 0, node);
    },
    remove() { this.parentNode.children = this.parentNode.children.filter(node => node !== this); },
    addEventListener(event, handler) { this[event] = handler; }
  });
  const nodes = Object.fromEntries([...page.matchAll(/ id="([^"]+)"/g)].map(([,id]) => [id, makeNode()]));
  const scenes = [...page.matchAll(/data-scene="([^"]+)"[^>]*>([^<]+)</g)]
    .map(([,scene,textContent]) => Object.assign(makeNode(), {dataset: {scene}, textContent}));
  const languageButtons = ['zh-CN', 'en'].map(language => Object.assign(makeNode(), {dataset: {language}}));
  const translated = Object.fromEntries([...page.matchAll(/<[^<>]*?data-i18n="([^"]+)"[^<>]*>([^<]*)/g)]
    .map(([tag,key,textContent]) => {
      const id = tag.match(/\bid="([^"]+)"/)?.[1];
      const element = nodes[id] ?? scenes.find(button => button.dataset.scene === key) ?? makeNode();
      element.dataset = {...element.dataset, i18n: key};
      element.textContent = textContent;
      return [key, element];
    }));
  const labels = ['language', 'preview', 'scene', 'setup', 'prompt'].map(i18nLabel =>
    Object.assign(makeNode(), {dataset: {i18nLabel}, 'aria-label': i18nLabel}));
  const root = {lang: 'en'};
  nodes.scenes.querySelectorAll = () => scenes;
  nodes['hero-art'].querySelector = () => null;
  nodes['hero-art'].getElementById = id => nodes[id];
  nodes['hero-art'].appendChild(nodes.thread);
  nodes['site-description'].content = translated.tagline.textContent;
  let copied, focused, selected, rejectClipboard = false;
  Object.assign(nodes['agent-command'], {
    value: prompt,
    focus() { focused = true; },
    select() { selected = true; }
  });
  const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map(([,src]) => read(src));
  const frames = new Set();
  const timers = new Map();
  const motion = {matches: true, addEventListener(event, callback) { this.callback = callback; }, removeEventListener() {}};
  let nextFrame = 0;
  let nextTimer = 0;
  const stored = new Map([['agents-at-work-language', 'zh-CN']]);
  runInNewContext(scripts.join('\n'), {
    localStorage: {
      getItem: key => stored.get(key),
      setItem: (key, value) => stored.set(key, value)
    },
    navigator: {clipboard: {async writeText(value) {
      if (rejectClipboard) throw new Error('Clipboard unavailable');
      copied = value;
    }}},
    document: {
      documentElement: root,
      getElementById: id => nodes[id],
      querySelectorAll: selector => ({
        '[data-language]': languageButtons,
        '[data-i18n]': Object.values(translated),
        '[data-i18n-label]': labels
      })[selector],
      createElementNS: makeNode,
      createElement() {
        const canvas = makeNode();
        const context = new Proxy({canvas, createImageData: () => ({data: []})}, {
          get: (target, key) => target[key] ?? (() => ({addColorStop() {}}))
        });
        canvas.getContext = () => context;
        return canvas;
      },
      addEventListener() {},
      removeEventListener() {}
    },
    matchMedia: query => query.includes('reduced-motion') ? motion : {matches: false},
    setTimeout(callback, duration) {
      assert.ok(duration > 0 && duration <= 5000);
      const id = ++nextTimer;
      timers.set(id, () => { timers.delete(id); callback(); });
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    requestAnimationFrame() { frames.add(++nextFrame); return nextFrame; },
    cancelAnimationFrame(id) { frames.delete(id); }
  });
  assert.ok(nodes.fabric.d.length > 0);
  assert.equal(root.lang, 'zh-CN');
  assert.equal(translated.projectDescription.textContent, 'ChatGPT、Gemini 或 Claude 思考时，动效会自动出现。');
  languageButtons[1].click();
  assert.equal(root.lang, 'en');
  assert.equal(stored.get('agents-at-work-language'), 'en');
  assert.equal(frames.size, 0);
  assert.equal(timers.size, 0);
  for (const scene of scenes.slice(1)) {
    scene.click();
    assert.equal(nodes['hero-art']['aria-label'], scene.textContent + ' preview');
    assert.equal(nodes['hero-art'].children.length, 2);
    assert.equal(scenes.filter(button => button['aria-pressed'] === 'true').length, 1);
    assert.equal(scene['aria-pressed'], 'true');
    assert.equal(frames.size, 0);
  }
  motion.matches = false;
  scenes[1].click();
  const previousTimer = [...timers.keys()][0];
  scenes[2].click();
  assert.equal(frames.size, 1);
  assert.equal(timers.size, 1);
  assert.equal(timers.has(previousTimer), false);
  languageButtons[0].click();
  assert.equal(root.lang, 'zh-CN');
  assert.equal(languageButtons[0]['aria-pressed'], 'true');
  assert.equal(stored.get('agents-at-work-language'), 'zh-CN');
  assert.equal(translated.projectTitle.textContent, '等待动效');
  assert.equal(translated.download.textContent, '下载 ZIP');
  assert.equal(translated.loadUnpacked.textContent, '加载已解压的扩展程序');
  assert.equal(labels[0]['aria-label'], '语言');
  assert.equal(nodes['hero-art']['aria-label'], '草地预览');
  assert.equal(frames.size, 1);
  await nodes['copy-command'].click();
  assert.match(copied, /^请帮我试用 Wait Knit/);
  assert.match(copied, /releases\/latest/);
  assert.match(nodes['copy-note'].textContent, /已复制/);
  languageButtons[1].click();
  assert.equal(nodes['hero-art']['aria-label'], 'meadows preview');
  timers.values().next().value();
  assert.equal(frames.size, 0);
  assert.equal(timers.size, 0);
  scenes[2].click();
  assert.equal(frames.size, 1);
  motion.matches = true;
  motion.callback();
  assert.equal(frames.size, 0);
  assert.equal(timers.size, 0);
  await nodes['copy-command'].click();
  assert.equal(copied, prompt);
  assert.match(nodes['copy-note'].textContent, /Copied/);
  rejectClipboard = true;
  await nodes['copy-command'].click();
  assert.equal(nodes['prompt-details'].open, true);
  assert.equal(focused, true);
  assert.equal(selected, true);
});
