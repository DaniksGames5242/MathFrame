// CHROMIUM_PATH=/path/to/chromium node tests/lesson-tutor-browser.cjs
// Открываем маршрут из vercel.json. Страница, график, задания, объяснения,
// проверка ответа и локальный диалог настоящие. Нет сетевых вызовов наружу.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const playwright = require('playwright');
const engine = process.env.LESSON_BROWSER || 'chromium';
assert.ok(['chromium', 'firefox', 'webkit'].includes(engine));
const phone = engine === 'firefox' ? { hasTouch: true } :
  playwright.devices[engine === 'webkit' ? 'iPhone 13' : 'Pixel 5'];

const root = path.join(__dirname, '..');
const route = require('../vercel.json').rewrites.find(r => r.source === '/lesson/');
assert.equal(route?.destination, '/pages/lesson.html');
const origin = 'https://mathframe.test';

async function open(browser, { mobile, search = '', lang = 'ru', blocked = false, dialog = true }) {
  const context = await browser.newContext(mobile
    ? { ...phone, viewport: { width: 360, height: 760 } }
    : { viewport: { width: 1366, height: 880 } });
  const errors = [];
  let offline = false;
  context.setDefaultTimeout(8000);
  context.on('page', tab => tab.on('pageerror', e => errors.push(e.message)));
  context.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  const page = await context.newPage();
  await context.addInitScript(({ origin, blocked, lang, mobile }) => {
    if (location.origin !== origin) return;
    if (blocked) {
      for (const key of ['localStorage', 'sessionStorage']) Object.defineProperty(window, key, {
        get() { throw new DOMException('Storage blocked', 'SecurityError'); }
      });
    } else {
      localStorage.setItem('mf-lang', lang);
      localStorage.setItem('theme', mobile ? 'light' : 'dark');
    }
  }, { origin, blocked, lang, mobile });
  await context.route('**/*', req => {
    const url = new URL(req.request().url());
    const file = url.pathname;
    if (offline || url.origin !== origin || req.request().method() !== 'GET') {
      errors.push('Неожиданный запрос ' + file);
      return req.abort();
    }
    if (file === '/lesson/') return req.fulfill({ path: path.join(root, route.destination) });
    if (file === '/api/relay/' && url.search === '?op=lesson') {
      return req.fulfill({ json: { configured: false, enabled: false } });
    }
    if (!dialog && file === '/assets/js/lesson/dialog/index.js') {
      return req.fulfill({ contentType: 'application/javascript', body: '// Диалог не подключён' });
    }
    if (file.startsWith('/assets/')) return req.fulfill({ path: path.join(root, file) });
    errors.push(file);
    return req.fulfill({ status: 404 });
  });
  const click = (selector, options) => mobile ? page.tap(selector, options) : page.click(selector, options);
  const phase = name => page.waitForSelector('.mf-tutor[data-phase="' + name + '"]');
  const panel = page.locator('.mf-tutor');
  const outcome = () => panel.getAttribute('data-outcome');
  async function checkLayout() {
    assert.ok(await panel.evaluate(el =>
      el.scrollWidth <= el.clientWidth + 1 && el.getBoundingClientRect().right <= innerWidth + 1 &&
      document.documentElement.scrollWidth <= innerWidth + 1));
  }
  async function network(disconnected) {
    offline = disconnected;
    await page.context().setOffline(disconnected);
    if (dialog && disconnected) {
      await page.locator('.mfd-status').filter({ hasText: /Нет сети|Offline/ }).waitFor();
    }
  }
  async function point(x, y) {
    const plot = page.locator('#lesson-plot svg.lesson-plot');
    const box = await plot.boundingBox();
    const u = Math.min(box.width, box.height) / 12;
    await click('#lesson-plot svg.lesson-plot', { position: { x: box.width / 2 + u * x, y: box.height / 2 - u * y } });
    const input = async id => Number((await page.inputValue(id)).replace('−', '-').replace(',', '.'));
    assert.equal(await input('#answer-x'), x);
    if (await page.isVisible('#answer-y')) assert.equal(await input('#answer-y'), y);
  }
  async function play() {
    const next = page.locator('#play-next');
    for (let i = 0; i < 6 && await next.isVisible() && await next.isEnabled(); i++) await click('#play-next');
  }
  async function exported() {
    const saved = page.waitForEvent('download');
    await click('[data-action="export"]');
    return JSON.parse(fs.readFileSync(await (await saved).path(), 'utf8'));
  }
  async function finish() {
    await checkLayout();
    assert.deepEqual(errors, []);
    await context.close();
  }
  await page.clock.setFixedTime(new Date('2026-03-01T10:00:00Z'));
  await page.goto(origin + '/lesson/' + search);
  await panel.waitFor();
  if (dialog) await page.waitForSelector('.mfd-status:not(:empty)');
  await page.evaluate(() => document.fonts.ready);
  await checkLayout();
  return { page, click, panel, phase, outcome, network, point, play, exported, checkLayout, finish };
}

async function branch(browser, mobile, topic) {
  const first = topic === 'sign', axis = topic === 'axis', unsure = topic === 'unknown';
  const lang = mobile && topic === 'slip' ? 'en' : 'ru';
  const ctx = await open(browser, { mobile, lang, search: first ? '?mode=error' : '', blocked: unsure, dialog: !unsure });
  const { page, click, panel, phase, outcome, network, point, play } = ctx;
  const check = () => click('#lesson-check');
  const research = () => click('.mf-tutor-study summary');
  const inView = async selector => {
    const box = await page.locator(selector).boundingBox();
    assert.ok(box && box.y >= -1 && box.y + box.height <= page.viewportSize().height + 1,
      'Вне экрана ' + selector + ' ' + JSON.stringify(box));
  };
  await phase('initial');
  assert.match(await page.textContent('#lesson-formula'), /x − 3/);
  if (first) {
    assert.match(await page.inputValue('#answer-x'), /^[-−]3$/);
    assert.equal(await page.inputValue('#answer-y'), '1');
    assert.equal(await page.evaluate(() => Object.keys(localStorage).some(k => k.includes('lesson.study'))), false);
    await research();
    await ctx.checkLayout();
    await click('[data-action="consent"]');
    await research();
  } else {
    await point(...(topic === 'confident' ? [3, 1] : unsure ? [1, 2] : [-3, 1]));
  }

  await network(true);
  await check();
  if (topic !== 'confident') {
    await phase('axis');
    assert.match(await page.textContent('#task-prompt'), /3/);
    await point(axis ? -3 : 3, 0);
    await check();
    if (axis) {
      await phase('axis');
      await page.locator('#lesson-plot .lp-axis.lp-lit').first().waitFor();
      await play();
      await point(3, 0);
      await check();
    }
  }
  await phase('zero');
  assert.match(await page.textContent('#task-prompt'), /x − 3/);
  await page.fill('#answer-x', first ? '-3' : unsure ? '2' : '3');
  await check();
  await phase('review');
  const clues = {
    axis: /масштаб/, sign: /знаком сдвига/, slip: /случайной|slip/,
    confident: /Обе проверки/, unknown: /мало данных/
  };
  assert.match(await panel.innerText(), clues[topic]);
  if (first) {
    await page.fill('.mfd-dialog textarea', 'Где вершина?');
    await click('.mfd-send');
    await page.locator('.mf-tutor-progress').filter({ hasText: /паузе/ }).waitFor();
    await click('#play-toggle');
    await phase('review');
  }
  await play();
  await phase('transfer');
  assert.equal(await outcome(), '');
  assert.match(await page.textContent('#lesson-formula'), /x \+ 2/);
  assert.equal(await page.inputValue('#answer-x'), '');
  assert.equal(await page.locator('#lesson-plot .lp-dot').count(), 0);
  if (axis) {
    await point(2, 3);
    await check();
    assert.equal(await outcome(), 'miss');
  }
  await point(-2, 3);
  await check();
  assert.equal(await outcome(), axis ? 'retry' : 'independent');
  await ctx.checkLayout();
  await inView('#lesson-result');
  await inView('[data-action="extra"]');
  await click('[data-action="extra"]');
  await phase('extra');
  assert.match(await page.textContent('#lesson-formula'), /x − 1/);
  if (first) {
    await click('#lesson-hint');
    await play();
  }
  await point(1, -2);
  await check();
  assert.equal(await outcome(), first ? 'guided' : 'independent');
  await inView('#lesson-result');
  await inView('[data-action="finish"]');
  if (first) {
    await research();
    const data = await ctx.exported();
    assert.equal(data.events.find(e => e.type === 'explain').diagnosis, topic);
    assert.equal(data.events.filter(e => e.type === 'offer').length, 1);
    assert.deepEqual(data.events.filter(e => e.type === 'attempt').map(e => e.stage), ['initial', 'axis', 'zero', 'transfer', 'extra']);
    assert.doesNotMatch(JSON.stringify(data), /Где вершина|answer|audio|origin|expected/);
    await click('[data-action="erase"]');
    assert.equal(await page.evaluate(() => Object.keys(localStorage).some(k => k.includes('lesson.study'))), false);
    await research();
  } else if (!unsure) {
    assert.equal(await page.evaluate(() => Object.keys(localStorage).some(k => k.includes('lesson.study'))), false);
  }
  await click('[data-action="finish"]');
  await phase('finished');
  await inView('.mf-tutor-progress');
  assert.match(await panel.innerText(), /Самопроверка|Self-check/);
  assert.match(await panel.innerText(), /Дополнительная задача|Extra problem/);
  await ctx.finish();
}

async function resume(browser, mobile) {
  const ctx = await open(browser, { mobile });
  const { page, phase, panel, click, point, play, outcome } = ctx;
  await phase('initial');
  await click('.mf-tutor-study summary');
  await click('[data-action="consent"]');
  await click('.mf-tutor-study summary');
  await point(-3, 1);
  await click('#lesson-check');
  await phase('axis');
  await page.reload();
  await phase('axis');
  await point(3, 0);
  await click('#lesson-check');
  await phase('zero');
  await page.reload();
  await phase('zero');
  await page.fill('#answer-x', '-3');
  await click('#lesson-check');
  await phase('review');
  assert.match(await panel.innerText(), /знаком сдвига/);
  await click('#mode-explore');
  await phase('exploring');
  await click('#back-to-task');
  await phase('review');
  await click('#play-toggle');
  await play();
  await phase('transfer');
  await point(-2, 3);
  await page.clock.setFixedTime(new Date('2026-03-02T10:00:00Z'));
  await page.reload();
  await phase('transfer');
  assert.match(await page.inputValue('#answer-x'), /^[-−]2$/);
  await click('#lesson-check');
  assert.equal(await outcome(), 'independent');
  await page.reload();
  await phase('transfer');
  assert.equal(await outcome(), 'independent');
  await click('.mf-tutor-study summary');
  const data = await ctx.exported();
  const { summarize } = await import('../tools/lesson-tutor/study/report.mjs');
  const report = summarize([data]);
  assert.equal(report.visits.returnedOnLaterUtcDay, 1);
  assert.equal(report.firstLesson.firstCorrectUnassisted, 1);
  assert.deepEqual(data.events.filter(e => e.type === 'visit').map(e => e.day), [0, 1]);
  for (const type of ['start', 'offer', 'explain']) assert.equal(data.events.filter(e => e.type === type).length, 1);
  await click('[data-action="erase"]');
  await click('.mf-tutor-study summary');
  await click('#reset-open');
  await click('#reset-confirm');
  await phase('initial');
  assert.equal(await page.inputValue('#answer-x'), '');
  await ctx.finish();
}

// Пока модуль был недоступен, плеер успел принять верный ответ.
async function practiceReturn(browser, mobile) {
  const ctx = await open(browser, { mobile, dialog: false });
  const { page, click, phase, point } = ctx;
  const script = origin + '/assets/js/lesson/tutor/index.js';
  await phase('initial');
  await point(-3, 1);
  await click('#lesson-check');
  await phase('axis');
  const keys = () => page.evaluate(() => Object.keys(sessionStorage).filter(k => k.startsWith('mathframe.lesson.tutor.')));
  assert.equal((await keys()).length, 1);
  await page.route(script, route => route.fulfill({ contentType: 'application/javascript', body: '' }));
  await page.reload();
  await page.waitForSelector('#lesson-task[data-kind="axis"]');
  await point(3, 0);
  await click('#lesson-check');
  await page.waitForSelector('#more-task');
  await page.unroute(script);
  await page.reload();
  await phase('checked');
  await click('[data-action="continue"]');
  await phase('zero');
  await click('#help-open');
  await click('#auto-save');
  await click('#help-panel [data-close]');
  assert.deepEqual(await keys(), []);
  await click('#reset-open');
  await click('#reset-confirm');
  await point(-3, 1);
  await click('#lesson-check');
  await phase('axis');
  assert.deepEqual(await keys(), []);
  await ctx.finish();
}

async function twoTabs(browser, mobile) {
  const ctx = await open(browser, { mobile, dialog: false });
  const { page, click, phase, point, panel } = ctx;
  await phase('initial');
  const second = await page.context().newPage();
  await second.goto(origin + '/lesson/');
  await second.waitForSelector('.mf-tutor[data-phase="initial"]');
  await page.bringToFront();
  await point(3, 1);
  await click('#lesson-check');
  await phase('zero');
  assert.match(await panel.innerText(), /Вершина найдена верно/);
  // Вторая вкладка доходит до того же вопроса после неверной вершины.
  await second.bringToFront();
  await second.fill('#answer-x', '-3');
  await second.fill('#answer-y', '1');
  await second.click('#lesson-check');
  await second.waitForSelector('.mf-tutor[data-phase="axis"]');
  await second.fill('#answer-x', '3');
  await second.click('#lesson-check');
  await second.waitForSelector('.mf-tutor[data-phase="zero"]');
  await page.bringToFront();
  await page.reload();
  await phase('zero');
  await page.fill('#answer-x', '3');
  await click('#lesson-check');
  await phase('review');
  assert.match(await panel.innerText(), /мало данных/);
  await ctx.finish();
}

(async () => {
  const executablePath = engine === 'chromium' ? process.env.CHROMIUM_PATH : process.env.LESSON_BROWSER_PATH;
  const browser = await playwright[engine].launch({ executablePath: executablePath || undefined });
  try {
    for (const mobile of [false, true]) {
      for (const topic of ['sign', 'axis', 'slip', 'confident', 'unknown']) await branch(browser, mobile, topic);
      await resume(browser, mobile);
      await practiceReturn(browser, mobile);
      await twoTabs(browser, mobile);
      console.log('Глава на /lesson/ — пять веток, офлайн, возврат, согласие и удаление', mobile ? '(касания)' : '(мышь)');
    }
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
