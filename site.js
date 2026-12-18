'use strict';

const heroArt = document.getElementById('hero-art');
const heroScene = mountKnit(heroArt);
const sceneButtons = [...document.getElementById('scenes').querySelectorAll('button')];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const stillTimes = {knit: 14, volcano: .83, meadow: 8};
const previewDuration = 4500;
const command = document.getElementById('agent-command');
const copy = document.getElementById('copy-command');
const note = document.getElementById('copy-note');
const description = document.getElementById('site-description');
const englishDescription = description.getAttribute('content');
const languageButtons = [...document.querySelectorAll('[data-language]')];
const pageText = [...document.querySelectorAll('[data-i18n]')].map(element => ({
  element, key: element.dataset.i18n, english: element.textContent
}));
const pageLabels = [...document.querySelectorAll('[data-i18n-label]')].map(element => ({
  element, key: element.dataset.i18nLabel, english: element.getAttribute('aria-label')
}));
const englishPrompt = command.value;
const chinese = {
  language: '语言',
  tagline: '让与 AI Agent 协作更有趣的开源实验。',
  projectType: '1.0 · 浏览器扩展',
  projectTitle: '等待动效',
  projectDescription: 'ChatGPT、Gemini 或 Claude 思考时，动效会自动出现。',
  preview: '动效预览',
  scene: '场景',
  knit: 'vibe-weaving',
  volcano: '火山',
  meadow: '草地',
  setup: '安装浏览器扩展',
  copyPrompt: '复制 Agent 指令',
  download: '下载 ZIP',
  setupNote: '把指令发给你的 Agent，也可以在 Chrome 或 Edge 里手动安装。',
  readPrompt: '查看指令',
  prompt: 'Agent 安装指令',
  manual: '手动安装',
  extract: '将 ZIP 解压到一个方便长期保留的文件夹。',
  open: '打开',
  or: '或',
  enableDeveloper: '，开启开发者模式。',
  choose: '点击',
  loadUnpacked: '加载已解压的扩展程序',
  selectFolder: '，选择包含',
  finishFolder: ' 的文件夹。',
  refresh: '刷新对话页，打开 Wait Knit 扩展并选择一个场景。',
  privacy: '隐私政策'
};
const messages = {
  en: {
    previewLabel: name => name + ' preview',
    erupt: 'Erupt again',
    copied: 'Copied. Paste the prompt into your agent.',
    selected: 'Prompt selected. Use your browser’s copy shortcut.'
  },
  'zh-CN': {
    previewLabel: name => name + '预览',
    erupt: '再次喷发',
    copied: '已复制，把指令粘贴到你的 Agent。',
    selected: '已选中指令，可以用浏览器的复制快捷键复制。'
  }
};
const chinesePrompt = '请帮我试用 Wait Knit。打开 https://github.com/JupiterGlimpse/wait-knit/releases/latest，下载官方 wait-knit ZIP，解压到一个可长期保留的文件夹，打开 gallery.html 让我体验 vibe-weaving、火山和草地。请帮我把该文件夹作为已解压的扩展程序加载到 Chrome 或 Edge。如果必须由我点击「加载已解压的扩展程序」，请打开扩展管理页并告诉我准确的文件夹路径。请保留浏览器的安装确认，不要读取或发送我的聊天内容。';
const languageKey = 'agents-at-work-language';
let activeScene = sceneButtons[0];
let language = 'en';
let previewTimer;

function updatePreviewLabels() {
  const {previewLabel, erupt} = messages[language];
  heroArt.setAttribute('aria-label', previewLabel(activeScene.textContent));
  const eruption = heroArt.querySelector('#landscape [role="button"]');
  if (eruption) {
    eruption.setAttribute('aria-label', erupt);
    eruption.querySelector('title').textContent = erupt;
  }
}

function setLanguage(next) {
  language = next === 'zh-CN' ? next : 'en';
  const isChinese = language === 'zh-CN';
  document.documentElement.lang = language;
  for (const {element, key, english} of pageText) element.textContent = isChinese ? chinese[key] : english;
  for (const {element, key, english} of pageLabels) element.setAttribute('aria-label', isChinese ? chinese[key] : english);
  description.setAttribute('content', isChinese ? chinese.tagline : englishDescription);
  for (const button of languageButtons) button.setAttribute('aria-pressed', button.dataset.language === language);
  command.value = isChinese ? chinesePrompt : englishPrompt;
  note.textContent = '';
  updatePreviewLabels();
}

function setScene(button) {
  clearTimeout(previewTimer);
  activeScene = button;
  const {scene} = button.dataset;
  const isKnitting = scene === 'knit';
  heroArt.setAttribute('viewBox', isKnitting ? '0 90 1010 484' : '0 214 1010 360');
  heroScene.mode(scene);
  const animate = !reducedMotion.matches;
  const start = animate && scene === 'meadow' ? 0 : stillTimes[scene];
  heroScene.start(start);
  if (animate) previewTimer = setTimeout(() => heroScene.pause(), previewDuration);
  else heroScene.pause();
  for (const item of sceneButtons) item.setAttribute('aria-pressed', item === button);
  updatePreviewLabels();
}

for (const button of languageButtons) {
  button.addEventListener('click', () => {
    setLanguage(button.dataset.language);
    try { localStorage.setItem(languageKey, language); } catch {}
  });
}

for (const button of sceneButtons) {
  button.addEventListener('click', () => setScene(button));
}

reducedMotion.addEventListener('change', () => {
  if (!reducedMotion.matches) return;
  clearTimeout(previewTimer);
  heroScene.pause();
});

setScene(sceneButtons[0]);
let preferredLanguage;
try { preferredLanguage = localStorage.getItem(languageKey); } catch {}
setLanguage(preferredLanguage);

copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(command.value);
    note.textContent = messages[language].copied;
  } catch {
    document.getElementById('prompt-details').open = true;
    command.focus();
    command.select();
    note.textContent = messages[language].selected;
  }
});
