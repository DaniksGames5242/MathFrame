// Из корня репозитория: CHROMIUM_PATH=/path/to/chromium node tests/lesson-dialog-browser.cjs
// Плеер, математическая проверка, интерфейс и голосовой контроллер настоящие.
// Ответы HTTP и события Web Speech в этом тесте заданы явно. Внешних вызовов нет.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const lessonFile = require('../vercel.json').rewrites.find(r => r.source === '/lesson/')?.destination;

const configured = { configured: true, enabled: true, provider: 'ngrok', route: 'openai' };
const fixture = `<!doctype html>
<html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="/assets/css/common.css"><link rel="stylesheet" href="/assets/css/lesson.css">
<body data-page="lesson"><main class="ls-main" style="max-width:380px;margin:auto">
<div id="lesson-dialog"></div></main>
<script defer src="/assets/js/lesson/dialog/index.js"></script>
<script type="module">
  import { createPlayer } from '/assets/js/lesson/player.mjs';
  const player = window.board = createPlayer({lang:document.documentElement.lang});
  const host = document.getElementById('lesson-dialog');
  window.mount = () => window.MathFrameDialog.mount(host, player.dialog);
  window.cleanup = mount();
</script>`;

function browserServices({ speech, blockStorage }) {
  // Условное браузерное окружение не просит у тестировщика разрешение.
  const replace = (key, value) => Object.defineProperty(window, key, { configurable: true, value });
  if (blockStorage) {
    for (const key of ['localStorage', 'sessionStorage']) Object.defineProperty(window, key, {
      get() { throw new DOMException('Storage blocked', 'SecurityError'); },
    });
  }
  window.utterances = [];
  window.microphones = [];
  replace('webkitSpeechRecognition', undefined);
  replace('SpeechRecognition', speech ? class {
    processLocally = false;
    start() { microphones.push(this); this.onstart(); }
    stop() {}
    abort() { this.aborted = true; }
  } : undefined);
  replace('SpeechSynthesisUtterance', speech ? class {
    constructor(text) { this.text = text; }
  } : undefined);
  replace('speechSynthesis', speech ? {
    getVoices: () => [{ lang: 'ru-RU', localService: true }],
    speak(u) { utterances.push(u); u.onstart(); },
    cancel() { if (utterances.length) utterances.at(-1).cancelled = true; },
  } : undefined);
}

async function setup(browser, { mobile, speech, blockStorage, english, lesson, active = true } = {}) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 320, height: 670 } : { width: 1280, height: 800 },
    isMobile: !!mobile, hasTouch: !!mobile,
  });
  page.setDefaultTimeout(5000);
  const errors = [], requests = [], replies = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(browserServices, { speech, blockStorage });
  await page.route('**/*', route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== 'https://mathframe.test') {
      errors.push(url.origin);
      return route.abort();
    }
    if (url.pathname === '/lesson/') {
      return route.fulfill({ path: path.join(__dirname, '..', lessonFile) });
    }
    if (url.pathname === '/') {
      const body = english ? fixture.replace('lang="ru"', 'lang="en" class="light"') : fixture;
      return route.fulfill({ contentType: 'text/html', body });
    }
    if (url.pathname.startsWith('/assets/')) {
      return route.fulfill({ path: path.join(__dirname, '..', url.pathname) });
    }
    if (url.pathname === '/api/relay/' && url.search === '?op=lesson') {
      requests.push(req);
      if (req.method() === 'GET') return route.fulfill({ json: active ? configured : { configured: false, enabled: false } });
      const reply = replies.shift();
      assert.ok(reply, 'Неожиданная отправка вопроса');
      return typeof reply === 'function' ? reply(route) : route.fulfill(reply);
    }
    return route.fulfill({ status: 404 });
  });
  await page.goto(lesson ? 'https://mathframe.test/lesson/?mode=error' : 'https://mathframe.test/');
  const ui = page.locator('.mfd-dialog');
  const input = ui.locator('textarea');
  const activate = locator => mobile ? locator.tap() : locator.click();
  const press = name => activate(ui.getByRole('button', { name, exact: true }));
  const question = async value => {
    await input.fill(value);
    if (mobile) await activate(ui.locator('.mfd-send'));
    else await input.press('Enter');
  };
  const state = () => page.evaluate(() => board.getState());
  const run = async cmd => {
    const result = await page.evaluate(c => board.run(c), cmd);
    assert.ok(result.ok, result.error);
  };
  const finish = async () => {
    assert.equal(await ui.evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
    assert.deepEqual(errors, []);
    assert.deepEqual(replies, []);
    await page.close();
  };
  await page.locator('.mfd-status').filter({ hasText: /настроен|configured/ }).waitFor();
  return { page, ui, input, question, press, state, run, activate, requests, replies, finish };
}

async function localScenario(browser, mobile) {
  const { page, ui, input, question, press, state, run, activate, requests, finish } =
    await setup(browser, { mobile, english: mobile, active: false, blockStorage: true });
  assert.equal(await ui.locator('.mfd-sound').isDisabled(), true);
  assert.equal(await ui.locator('.mfd-mic').isDisabled(), true);
  assert.match(await ui.innerText(), mobile ? /not configured/ : /не настроен/);
  await page.context().setOffline(true);
  await ui.locator('.mfd-status').filter({ hasText: mobile ? 'Offline' : 'Нет сети' }).waitFor();
  await run({ type: 'ask', task: { id: 'one', kind: 'vertex', prompt: 'Test prompt', independent: true } });
  await question(mobile ? 'Start' : 'Завтра контрольная по параболам, я запутался');
  assert.match(await ui.innerText(), /Test prompt/);
  assert.equal((await state()).assisted, false);
  await question('h = −2');
  assert.equal((await state()).params.h, 3);
  assert.match(await ui.innerText(), mobile ? /locked/ : /закреплены/);
  await question(mobile ? 'Why here?' : 'А почему здесь так?');
  assert.equal((await state()).fact, null);
  await press(mobile ? 'Vertex' : 'Вершина');
  const proof = await state();
  assert.equal(proof.fact.kind, 'proof');
  assert.equal(await ui.locator('.mfd-reply p').textContent(), proof.fact.text);
  assert.deepEqual(proof.highlights, ['vertex', 'formula']);
  await activate(ui.locator('.mfd-resume'));
  assert.equal((await state()).fact, null);
  await run({ type: 'point', point: { x: -3, y: 1 } });
  await activate(ui.locator('.mfd-selection'));
  assert.match(await ui.innerText(), mobile ? /At what x/ : /При каком x/);
  await question('51');
  assert.match(await ui.innerText(), /50/);
  await question(mobile ? '2.125' : '2,125');
  const calc = await state();
  assert.equal(calc.fact.point.x, 2.125);
  assert.deepEqual(calc.point, { x: -3, y: 1 });
  assert.equal(calc.attempts, 0);
  await run({ type: 'explore' });
  await question('a = 0');
  await question(mobile ? 'Where is the vertex?' : 'Где вершина?');
  assert.equal((await state()).fact.kind, 'unknown');
  assert.equal(await ui.locator('.mfd-reply p').textContent(), (await state()).fact.text);
  await question(mobile ? 'Does it always open upward?' : 'Всегда ли ветви вверх?');
  assert.equal((await state()).fact.kind, 'counterexample');
  await run({ type: 'return' });
  assert.deepEqual((await state()).params, { a: 1, h: 3, k: 1 });
  await question('An unfamiliar question');
  assert.equal(await input.inputValue(), 'An unfamiliar question');
  assert.equal(requests.length, 1, 'Только GET при загрузке');
  await run({ type: 'reset' });
  assert.equal(await input.inputValue(), '');
  await finish();
}

async function voiceScenario(browser) {
  const { page, ui, input, question, state, run, activate, requests, finish } =
    await setup(browser, { speech: true, mobile: true });
  const button = className => activate(ui.locator(className));
  const utterance = () => page.evaluate(() => utterances.at(-1)?.text);
  const camera = { x: 1.5, y: -1, zoom: 2 };
  await run({ type: 'explain', id: 'frames', frames: [
    { text: 'При x = 3 скобка равна нулю.', objects: ['h', 'axisX'], duration: 30000 },
    { text: 'Квадрат неотрицателен.', objects: ['vertex'], duration: 30000 },
  ] });
  await button('.mfd-sound');
  assert.equal(await utterance(), (await state()).player.text);
  await run({ type: 'camera', camera });
  await run({ type: 'select', object: 'axisX' });
  assert.equal((await state()).player.status, 'paused');
  assert.ok(await page.evaluate(() => utterances[0].cancelled));
  await question('Почему здесь так?');
  const current = await state();
  assert.equal(current.fact.kind, 'observation');
  assert.equal(await utterance(), current.fact.text);
  assert.deepEqual(current.highlights, current.fact.objects);
  await button('.mfd-resume');
  await page.evaluate(() => utterances[0].onend());
  const back = await state();
  assert.equal(back.player.index, 0, 'Позднее событие старой реплики не листает новый кадр');
  assert.equal(await utterance(), back.player.text);
  assert.deepEqual(back.camera, camera);
  assert.deepEqual(back.highlights, ['h', 'axisX']);
  await page.evaluate(() => utterances.at(-1).onend());
  assert.equal((await state()).player.index, 1);
  assert.deepEqual((await state()).highlights, ['vertex']);
  assert.equal(await utterance(), 'Квадрат неотрицателен.');
  await button('.mfd-mic');
  assert.equal((await state()).player.status, 'paused');
  assert.ok(await page.evaluate(() => utterances.at(-1).cancelled));
  await page.evaluate(() => microphones.at(-1).onresult({
    resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'Ось игрек' } }],
  }));
  assert.equal(await input.inputValue(), 'Ось игрек');
  assert.equal((await state()).fact, null, 'Диктовка ничего не отправляет');
  await button('.mfd-mic');
  await page.evaluate(() => microphones.at(-1).onerror({ error: 'not-allowed' }));
  assert.match(await ui.innerText(), /не разрешил/);
  assert.equal(await input.inputValue(), 'Ось игрек');
  await button('.mfd-mic');
  await input.fill('Ось x');
  await page.evaluate(() => microphones.at(-1).onresult({
    resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'Не тот ответ' } }],
  }));
  assert.equal(await input.inputValue(), 'Ось x');
  await button('.mfd-send');
  assert.equal(await utterance(), (await state()).fact.text);
  await button('.mfd-sound');
  assert.ok(await page.evaluate(() => utterances.at(-1).cancelled));
  assert.equal(await ui.locator('.mfd-sound').getAttribute('aria-pressed'), 'false');
  await question('Прочитай вслух');
  assert.equal(await ui.locator('.mfd-sound').getAttribute('aria-pressed'), 'true');
  await question('Выключи озвучку');
  assert.equal(await ui.locator('.mfd-sound').getAttribute('aria-pressed'), 'false');
  assert.equal(requests.length, 1);
  await page.evaluate(() => { cleanup(); cleanup(); });
  assert.equal(await ui.count(), 0);
  await page.evaluate(() => { window.cleanup = mount(); });
  await ui.locator('.mfd-status').filter({ hasText: 'настроен' }).waitFor();
  await finish();
}

// Полная страница из маршрута Vercel. У теста нет доступа к экземпляру доски.
async function lessonScenario(browser, mobile) {
  const { page, ui, input, activate, requests, finish } =
    await setup(browser, { mobile, speech: true, lesson: true, active: false, blockStorage: true });
  const spoken = () => page.evaluate(() => utterances.at(-1).text);
  const end = () => page.evaluate(() => utterances.at(-1).onend());
  const click = selector => activate(page.locator(selector));
  const caption = () => page.textContent('#player-caption');
  const phase = name => page.locator('#lesson-tutor [data-phase=' + name + ']').waitFor();
  const answer = async (x, y) => {
    if (x != null) await page.fill('#answer-x', String(x));
    if (y != null) await page.fill('#answer-y', String(y));
    await click('#lesson-check');
  };
  await phase('initial');
  await page.context().setOffline(true);
  await click('#dialog-open');
  await click('.mfd-sound');
  assert.equal(await spoken(), await page.textContent('#task-prompt'));
  await answer();
  await phase('axis');
  await answer(3);
  await phase('zero');
  await answer(-3);
  await phase('review');
  const before = await caption();
  assert.match(before, /−3.+37/);
  assert.equal(await spoken(), before);
  await click('.mfd-sound');
  assert.equal(await page.innerText('#play-toggle'), 'Продолжить');
  assert.ok(await page.evaluate(() => utterances.at(-1).cancelled));
  await click('.mfd-sound');
  await click('#play-toggle');
  await page.evaluate(() => { window.oldFrame = utterances.at(-1); });
  await page.selectOption('#inspect', 'axisX');
  await click('#zoom-in');
  const curve = page.locator('.lp-curve:not(.lp-example)');
  const zoomed = await curve.getAttribute('d');
  await click('#dialog-open');
  await click('.mfd-mic');
  assert.equal(await page.evaluate(() => microphones.at(-1)?.processLocally), true);
  await page.evaluate(() => microphones.at(-1).onresult({
    resultIndex: 0, results: [{ isFinal: true, 0: { transcript: 'А почему здесь так?' } }],
  }));
  assert.equal(await input.inputValue(), 'А почему здесь так?');
  assert.equal(await caption(), before);
  await click('.mfd-send');
  assert.match(await caption(), /Ось x/);
  assert.equal(await spoken(), await caption());
  assert.ok(await page.locator('.lp-axis.lp-lit').count());
  assert.equal(await ui.locator('.mfd-reply').isVisible(), false, 'Реплика показана один раз');
  await click('#play-toggle');
  await page.evaluate(() => oldFrame.onend());
  assert.equal(await caption(), before);
  assert.equal(await curve.getAttribute('d'), zoomed);
  const total = Number((await page.innerText('#frame-counter')).split('/')[1]);
  assert.ok(total > 1);
  for (let i = 1; i <= total; i++) {
    assert.equal(await page.innerText('#frame-counter'), i + ' / ' + total);
    assert.equal(await spoken(), await caption());
    await end();
  }
  await phase('transfer');
  assert.equal(await spoken(), await page.textContent('#task-prompt'));
  await answer(-2, 3);
  await page.locator('#lesson-tutor [data-outcome=independent]').waitFor();
  assert.equal(requests.length, 1);
  await finish();
}

async function keyboardScenario(browser) {
  const { page, ui, input, requests, finish } = await setup(browser, { mobile: true, lesson: true });
  const visible = selector => page.waitForFunction(sel => {
    const bounds = document.querySelector(sel)?.getBoundingClientRect();
    return bounds?.height > 0 && bounds.top >= 0 && bounds.bottom <= window.visualViewport.height + 1;
  }, selector);
  const draft = 'Помоги разобраться с выражением справа';
  await page.setViewportSize({ width: 390, height: 844 });
  await page.tap('#dialog-open');
  await page.setViewportSize({ width: 390, height: 420 });
  await visible('.mfd-input');
  await input.fill('А почему здесь так?');
  await input.press('Enter');
  await visible('.mfd-dialog > .mfd-choices');
  await visible('.mfd-reply');
  await page.keyboard.press('Tab');
  assert.equal(await ui.locator('button:focus').innerText(), 'График');
  await page.keyboard.press('Escape');
  assert.equal(await input.evaluate(el => el === document.activeElement), true);
  await page.setViewportSize({ width: 320, height: 345 });
  await input.fill(draft);
  await input.press('Enter');
  await visible('.mfd-dialog > .mfd-choices');
  await visible('.mfd-reply');
  await page.keyboard.press('Enter');
  assert.equal(requests.length, 1, 'Повторный ввод не подтверждает отправку в ИИ');
  await page.keyboard.press('Tab');
  assert.equal(await ui.locator('summary:focus').innerText(), 'Показать точный запрос');
  await page.keyboard.press('Escape');
  assert.equal(await input.inputValue(), draft);
  assert.equal(await ui.locator('.mfd-packet').count(), 0);
  await visible('.mfd-input');
  await finish();
}

async function remoteScenario(browser) {
  const { page, ui, input, question, press, state, run, requests, replies, finish } = await setup(browser);
  const message = 'Поясни изгиб вот этой штуки <b>пожалуйста</b>';
  const send = () => press('Отправить в ИИ');
  const action = () => ui.locator('.mfd-reply p').textContent();
  await run({ type: 'ask', task: { id: 'private-id', kind: 'vertex', prompt: 'Private prompt' } });
  await run({ type: 'answer', answer: { x: -3, y: 1 } });
  await run({ type: 'select', object: 'curve' });
  await question('(−3; 1)');
  assert.equal(await ui.locator('.mfd-packet').count(), 0);
  assert.equal((await state()).attempts, 1);
  await question(message);
  assert.equal(requests.length, 1);
  const packet = await ui.locator('.mfd-packet pre').textContent();
  assert.equal(await ui.locator('pre b').count(), 0);
  assert.deepEqual(JSON.parse(packet), {
    provider: 'ngrok', route: 'openai', question: message,
    context: {
      params: { a: 1, h: 3, k: 1 }, selection: 'curve', task: { kind: 'vertex' }, player: { status: 'idle' },
    },
  });
  replies.push({ json: { command: { type: 'inspect', object: 'curve' } } });
  await send();
  await press('Объяснить · График');
  assert.equal(requests.at(-1).postData(), packet);
  assert.equal(requests.at(-1).headers().referer, undefined);
  assert.equal(requests.at(-1).headers().authorization, undefined);
  assert.equal(await action(), (await state()).fact.text);
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0);
  await question('Универсально ли это свойство?');
  assert.equal(JSON.parse(await ui.locator('pre').textContent()).context.selection, null);
  replies.push({ json: { command: { type: 'clarify', reason: 'claim' } } });
  await send();
  await press('Всегда есть корни?');
  assert.equal((await state()).fact.kind, 'counterexample');
  await run({ type: 'clearTask' });

  await question('Давай подвинем это немного');
  replies.push({ json: { command: { type: 'set', params: { h: -2 } } } });
  await send();
  await ui.getByText(/Укажи параметр и значение/).waitFor();
  assert.equal((await state()).params.h, 3, 'Не принимаем придуманное моделью число');
  await question('Сдвиг по горизонтали можно поменять на −2?');
  replies.push({ json: { command: { type: 'set', params: { h: -2 } } } });
  await send();
  await ui.getByText('h = -2', { exact: true }).waitFor();
  assert.equal((await state()).params.h, 3);
  await press('h = -2');
  assert.equal((await state()).params.h, -2);
  await question('Подвинем ещё?');
  let respond;
  replies.push(route => { respond = () => route.fulfill({ json: { command: { type: 'inspect', object: 'a' } } }); });
  const posted = page.waitForRequest(req => req.method() === 'POST');
  await send();
  await posted;
  await run({ type: 'select', object: 'formula' });
  await respond();
  assert.equal((await state()).fact, null);
  assert.equal(await input.inputValue(), 'Подвинем ещё?');
  assert.equal(await ui.getByText('Отменить запрос').count(), 0);

  await question(message);
  replies.push({ json: { command: { type: 'explain', frames: [], id: 'fake' } } });
  await send();
  await ui.locator('.mfd-status').filter({ hasText: 'Не удалось проверить' }).waitFor();
  assert.equal(await input.inputValue(), message);
  assert.equal((await state()).player.status, 'idle');
  assert.equal((await state()).fact, null);
  await press('Проверить связь');
  replies.push({ status: 429, headers: { 'Retry-After': '67' }, json: { code: 'rate' } });
  await send();
  await ui.locator('.mfd-status').filter({ hasText: '2 мин' }).waitFor();
  const afterLimit = requests.length;
  await press('Проверить связь');
  await question('Где вершина?');
  assert.equal(requests.length, afterLimit);
  assert.equal((await state()).fact.kind, 'proof');
  await finish();
}

async function failureScenario(browser) {
  const { page, ui, input, question, press, state, run, requests, replies, finish } =
    await setup(browser, { mobile: true });
  const send = () => press('Отправить в ИИ');
  const status = text => ui.locator('.mfd-status').filter({ hasText: text }).waitFor();
  const retry = () => press('Проверить связь');
  const draft = 'Помоги разобраться с выражением справа';
  await page.clock.install();
  await question(draft);
  await press('Отмена');
  assert.equal(await input.inputValue(), draft);
  assert.equal(requests.length, 1);
  await question(draft);
  await input.fill('Отредактированный вопрос');
  assert.equal(await ui.locator('pre').count(), 0, 'Изменение вопроса снимает подтверждение');
  await input.evaluate(el => {
    const clipboardData = new DataTransfer();
    clipboardData.setData('text/plain', 'x'.repeat(501));
    const event = new ClipboardEvent('paste', { clipboardData, bubbles: true, cancelable: true });
    if (el.dispatchEvent(event)) throw new Error('Вставка длинного текста была разрешена');
  });
  assert.match(await ui.innerText(), /500/);
  await question('я'.repeat(500));
  await ui.locator('.mfd-packet summary').tap();
  assert.equal(await ui.evaluate(el => el.scrollWidth <= el.clientWidth + 1), true);
  assert.equal(requests.length, 1);
  await question(draft);
  let release;
  const hold = () => {
    replies.push(route => { release = () => route.fulfill({ json: { command: { type: 'hint' } } }); });
    return page.waitForRequest(req => req.method() === 'POST');
  };
  const post = hold();
  await send();
  await post;
  await page.clock.fastForward(18_001);
  await status('не ответил вовремя');
  await release();
  assert.equal(await input.inputValue(), draft);

  await retry();
  const next = hold();
  await send();
  await next;
  await page.context().setOffline(true);
  await status('Нет сети');
  await release();
  await page.context().setOffline(false);
  await status('настроен');
  assert.equal(requests.filter(req => req.method() === 'POST').length, 2, 'После подключения не пересылаем вопрос');
  assert.equal(await input.inputValue(), draft);
  await question(draft);
  replies.push({ status: 503, json: { code: 'disabled', details: 'Do not show this' } });
  await send();
  await status('отключён');
  assert.doesNotMatch(await ui.innerText(), /Do not show this/);
  await retry();
  replies.push({ status: 200, contentType: 'text/html', body: '<p>invalid service answer</p>' });
  await send();
  await status('недоступен');
  assert.equal(await input.inputValue(), draft);
  await retry();
  replies.push({ status: 429, json: { code: 'busy', retryAfterSec: 8 } });
  await send();
  await status('занят');
  await page.clock.fastForward(8001);
  await status('снова проверить');
  assert.equal((await state()).fact, null);
  await run({ type: 'set', params: { a: -1.2, k: -1 } });
  await question('Покажи вершину');
  assert.equal((await state()).fact.kind, 'proof');
  await finish();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true });
  try {
    await localScenario(browser, false);
    await localScenario(browser, true);
    await voiceScenario(browser);
    await lessonScenario(browser, false);
    await lessonScenario(browser, true);
    await keyboardScenario(browser);
    await remoteScenario(browser);
    await failureScenario(browser);
    console.log('Диалог в браузере — мышь, касания, офлайн, голос, отмена и ошибки relay пройдены.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
