// Из корня репозитория с Playwright: node tests/lesson-browser.cjs
// Для системного Chromium задайте CHROMIUM_PATH. Для проверки на другом
// движке Playwright задайте LESSON_BROWSER=webkit или firefox.
const assert = require('node:assert/strict');
const path = require('node:path');
const playwright = require('playwright');
const engine = process.env.LESSON_BROWSER || 'chromium';
assert.ok(['chromium', 'webkit', 'firefox'].includes(engine));
const { rewrites } = require('../vercel.json');

const root = path.join(__dirname, '..');
const site = 'https://mathframe.test';
const lesson = site + '/lesson/';
const tutorView = site + '/assets/js/lesson/tutor/view.mjs';
const pageFile = rewrites.find(r => r.source === '/lesson/')?.destination;
const formula = 'y = (x − 3)² + 1';
const caption = page => page.locator('#player-caption').innerText();
const curve = page => page.locator('.lp-curve:not(.lp-example)').getAttribute('d');
const visible = (page, selector) => page.locator(selector).waitFor();
const result = (page, correct) => visible(page, '#lesson-result[data-correct="' + correct + '"]');

// Используем опубликованную разметку и настоящие JS/CSS. Только в автономных
// сценариях исключаем необязательные скрипты. Никаких запросов к сервисам.
async function open(browser, {
  url = lesson, mobile = false, en = false, blocked = false, offline = false,
  modules = [], missingView = false,
} = {}) {
  const page = await browser.newPage({
    viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 860 },
    isMobile: mobile && engine !== 'firefox', hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1,
    colorScheme: mobile ? 'light' : 'dark', reducedMotion: 'reduce',
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.stack || e.message));
  page.on('console', m => {
    if (missingView && m.location().url === tutorView && m.text().includes('404')) return;
    if (m.type() === 'error') errors.push(m.location().url + ' ' + m.text());
  });
  await page.route('**/*', route => {
    const { origin, pathname } = new URL(route.request().url());
    // Вне Chromium отключаем сеть после загрузки страницы. Единственный
    // допустимый запрос к API до отключения — проверка доступности диалога.
    if (engine !== 'chromium' && origin === site && pathname === '/api/relay/' && route.request().method() === 'GET') {
      return route.fulfill({ json: { configured: false, enabled: false } });
    }
    if (origin !== site || pathname.startsWith('/api/')) {
      errors.push('Неожиданный запрос ' + origin + pathname);
      return route.abort();
    }
    const plugin = pathname.match(/^\/assets\/js\/lesson\/(tutor|dialog)\/index\.js$/);
    if (plugin && !modules.includes(plugin[1])) {
      return route.fulfill({ contentType: 'application/javascript', body: '' });
    }
    return route.fulfill({ path: path.join(root, pathname === '/lesson/' ? pageFile : pathname) });
  });
  let viewFailed = false;
  if (missingView) await page.route(tutorView, route => {
    viewFailed = true;
    return route.fulfill({ status: 404, body: 'Missing optional module' });
  });
  await page.addInitScript(({ en, blocked }) => {
    if (en) localStorage.setItem('mf-lang', 'en');
    if (blocked) for (const key of ['localStorage', 'sessionStorage']) {
      Object.defineProperty(window, key, {
        get() { throw new DOMException('Storage disabled', 'SecurityError'); },
      });
    }
  }, { en, blocked });
  if (offline && engine === 'chromium') await page.context().setOffline(true);
  await page.goto(url);
  await visible(page, '.lesson-plot');
  await page.evaluate(() => document.fonts.ready);
  if (offline && engine !== 'chromium') {
    await page.locator('#lesson-dialog textarea').waitFor();
    await page.waitForLoadState('networkidle');
    await page.context().setOffline(true);
  }
  return { page, async close() {
    await page.close();
    assert.equal(viewFailed, missingView);
    assert.deepEqual(errors, []);
  } };
}

async function layout(page, en = false) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, 'Горизонтальная прокрутка');
  for (const role of ['button', 'combobox', 'textbox', 'radio', 'slider', 'application']) {
    assert.equal(await page.getByRole(role, { name: '', exact: true }).count(), 0, 'Нет доступного имени ' + role);
  }
  if (en) {
    assert.doesNotMatch(await page.locator('body').innerText(), /[А-Яа-яЁё]/);
    assert.deepEqual(await page.locator('[aria-label]:visible').evaluateAll(nodes =>
      nodes.map(n => n.getAttribute('aria-label')).filter(s => /[А-Яа-яЁё]/.test(s))), []);
  }
}

// isVisible() проверяет наличие в раскладке, но допускает элементы за краем
// экрана. В разборе ученику нужно видеть одновременно график и текущую фразу.
async function inView(page, ...selectors) {
  for (const selector of selectors) {
    const box = await page.locator(selector).boundingBox();
    assert.ok(box && box.y >= -1 && box.y + box.height <= page.viewportSize().height + 1,
      selector + ' за пределами экрана: ' + JSON.stringify(box));
  }
}

async function mark(page, x, y, touch = false) {
  const plot = page.getByRole('application');
  const { width, height } = await plot.boundingBox();
  const unit = Math.min(width, height) / 12;
  const position = { x: width / 2 + unit * x, y: height / 2 - unit * y };
  if (touch) await plot.tap({ position });
  else await plot.click({ position });
}

async function answer(page, x, y) {
  await page.fill('#answer-x', String(x));
  if (y != null) await page.fill('#answer-y', String(y));
  await page.click('#lesson-check');
}

async function practice(browser) {
  const { page, close } = await open(browser);
  assert.equal(await page.innerText('#lesson-formula'), formula);
  assert.equal(await page.locator('html.light').count(), 0);
  await layout(page);
  await visible(page, '#dialog-status');
  assert.equal(await page.locator('.lp-dot').count(), 0);
  // После загрузки отсекаем даже перехваченные запросы приложения. Chromium
  // может отдельно обратиться за значком вкладки уже после события load.
  const icon = await page.getAttribute('link[rel=icon]', 'href');
  await page.route(url => url.pathname !== icon, route => route.abort('internetdisconnected'));
  await page.context().setOffline(true);
  await mark(page, -3, 1);
  assert.match(await page.inputValue('#answer-x'), /^[−-]3$/);
  assert.equal(await page.inputValue('#answer-y'), '1');
  assert.equal(await page.isVisible('#lesson-result'), false, 'Выбор не отправляет ответ');
  await page.click('#clear-point');
  assert.equal(await page.inputValue('#answer-x'), '');
  assert.equal(await page.locator('.lp-dot').count(), 0);
  await answer(page, '2 + 1', '');
  await visible(page, '#answer-error');
  assert.equal(await page.isVisible('#lesson-result'), false);
  await answer(page, '−3', '1,0');
  await result(page, false);
  assert.doesNotMatch(await page.innerText('#lesson-result'), /\(3; 1\)/);
  assert.equal(await page.locator('.lp-dot.lp-focus').count(), 0, 'Подсказки пока не было');

  await page.click('#lesson-hint');
  await visible(page, '#lesson-player');
  const step = await caption(page);
  assert.ok(step);
  await mark(page, 2, 2);
  assert.equal(await page.inputValue('#inspect'), 'curve');
  assert.match(await page.innerText('#play-toggle'), /Продолжить/);
  await page.click('#zoom-in');
  const zoomed = await curve(page);
  await page.selectOption('#inspect', 'symmetry');
  await page.click('#inspect-go');
  // У вертикального пути SVG нулевая ширина bounding box.
  assert.match(await page.getAttribute('.lp-symmetry', 'd'), /^M[\d.]+ 0V[1-9]/);
  assert.match(await caption(page), /x = 3/);
  await page.click('#play-toggle');
  assert.equal(await caption(page), step, 'Возвращается прерванная реплика');
  assert.equal(await curve(page), zoomed, 'Сохраняется ракурс');
  assert.equal(await page.locator('.lp-symmetry').count(), 0);
  await page.click('#play-next');
  assert.notEqual(await caption(page), step);
  await page.click('#play-toggle');
  const paused = await caption(page);
  await page.click('#mode-explore');
  await page.fill('#param-a', '0');
  await visible(page, '#line-note');
  assert.match(await curve(page), /^M0 [0-9.]+H/);
  await page.selectOption('#inspect', 'vertex');
  await page.click('#inspect-go');
  assert.match(await caption(page), /нет вершины/);
  await page.click('#play-toggle');
  await page.click('#back-to-task');
  assert.equal(await page.innerText('#lesson-formula'), formula);
  assert.equal(await caption(page), paused);
  assert.match(await page.inputValue('#answer-x'), /^[−-]3$/);
  await page.click('#zoom-home');
  await mark(page, 3, 1);
  await page.click('#lesson-check');
  await result(page, true);

  // Все семь форм ответа проверяем через интерфейс без обращения к движку из теста.
  await page.click('#more-task');
  assert.equal(await page.innerText('#lesson-formula'), 'y = −(x + 2)² + 3');
  assert.equal(await page.inputValue('#answer-x'), '');
  assert.equal(await page.isVisible('#lesson-result'), false);
  await answer(page, -2, 3);
  await result(page, true);
  assert.match(await page.innerText('#lesson-result'), /самостоятельно|без подсказ/i);
  for (const [kind, value] of [['axis', 4], ['zero', -3], ['direction', 'down'],
    ['symmetry', '1,5'], ['extremum', 2], ['value', 1]]) {
    await page.click('#more-task');
    assert.equal(await page.getAttribute('#lesson-task', 'data-kind'), kind);
    if (kind === 'direction') {
      await page.check('#direction input[value="down"]');
      await page.click('#lesson-check');
    } else {
      assert.equal(await page.isVisible('#answer-y'), false);
      await answer(page, value);
    }
    await result(page, true);
  }
  await close();
}

async function storage(browser) {
  const { page, close } = await open(browser);
  await answer(page, -3, 1);
  await result(page, false);
  await page.click('#lesson-hint');
  await page.click('#play-next');
  const step = await caption(page);
  await page.click('#zoom-in');
  const zoomed = await curve(page);
  // Headless Chromium держит вкладки активными. Перезагрузка даёт реальное
  // событие visibilitychange с hidden, до смены документа.
  await page.evaluate(() => document.addEventListener('visibilitychange', () => {
    if (document.hidden) sessionStorage.paused = document.querySelector('#play-toggle').textContent;
  }));
  await page.reload();
  assert.match(await page.evaluate(() => sessionStorage.paused), /Продолжить/);
  await result(page, false);
  assert.equal(await curve(page), zoomed);
  assert.equal(await caption(page), step);
  assert.match(await page.innerText('#play-toggle'), /Продолжить/);
  await page.click('#reset-open');
  await page.keyboard.press('Escape');
  await result(page, false);
  await page.click('#reset-open');
  await page.click('#reset-confirm');
  assert.equal(await page.isVisible('#lesson-player'), false);
  assert.equal(await page.inputValue('#answer-x'), '');
  await mark(page, 1, 2);
  await page.reload();
  assert.equal(await page.inputValue('#answer-x'), '1');
  await page.click('#help-open');
  await page.uncheck('#auto-save');
  await page.keyboard.press('Escape');
  await answer(page, 3, 1);
  await result(page, true);
  await page.reload();
  assert.equal(await page.isChecked('#auto-save'), false);
  assert.equal(await page.inputValue('#answer-x'), '');
  assert.equal(await page.isVisible('#lesson-result'), false);
  await close();
}

async function linksAndModel(browser) {
  const { page, close } = await open(browser, { url: site + '/pages/lesson.html?mode=error' });
  assert.equal(await page.textContent('.lp-coords'), '(−3; 1)');
  await page.click('#lesson-check');
  await result(page, false);
  await page.click('#share-open');
  await page.check('[name=link][value=error]');
  assert.equal(await page.inputValue('#share-link'), lesson + '?mode=error');
  await page.check('[name=link][value=scene]');
  assert.equal(await page.inputValue('#share-link'), lesson + '?a=1&h=3&k=1');
  // Не изменяем системный буфер обмена при запуске теста.
  await page.evaluate(() => { navigator.clipboard.writeText = async s => { window.copied = s; }; });
  await page.click('#copy-link');
  assert.equal(await page.evaluate(() => window.copied), await page.inputValue('#share-link'));
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'share-open');
  await page.goto(lesson + '?a=-0.5&h=-2.5&k=1.5');
  assert.equal(await page.innerText('#lesson-formula'), 'y = −0,5·(x + 2,5)² + 1,5');
  assert.equal(await page.isVisible('#lesson-result'), false);
  await page.press('#param-h', 'ArrowRight');
  assert.equal(await page.inputValue('#param-h'), '-2.4');
  await page.click('#open-model');
  const frame = page.frameLocator('#model-host iframe');
  const a = frame.getByRole('slider', { name: 'a', exact: true });
  await page.waitForSelector('#model-toggle:enabled');
  const checkPalette = async () => {
    const palette = el => {
      const { colorScheme, backgroundColor } = getComputedStyle(el);
      return [colorScheme, backgroundColor];
    };
    assert.deepEqual(await frame.locator('html').evaluate(palette), await page.locator('#model-panel').evaluate(palette));
  };
  await checkPalette();
  assert.equal(await a.inputValue(), '-0.5');
  await page.click('#model-toggle');
  assert.match(await page.innerText('#model-toggle'), /Продолжить/);
  await a.press('End');
  await page.waitForFunction(() => document.querySelector('#param-a').value === '2');
  await page.click('#model-panel .ls-player-actions [data-close]');
  await page.locator('#model-host iframe').waitFor({ state: 'detached' });
  assert.equal(await page.innerText('#lesson-formula'), 'y = 2·(x + 2,4)² + 1,5');
  await page.click('#theme');
  await page.click('#open-model');
  await page.waitForSelector('#model-toggle:enabled');
  await checkPalette();
  await page.click('#model-panel .ls-player-actions [data-close]');
  await page.locator('#model-host iframe').waitFor({ state: 'detached' });
  await page.click('#claims summary');
  await page.click('#claim-options button:first-child');
  assert.ok(await page.getAttribute('.lp-example', 'd'));
  assert.match(await caption(page), /Контрпример/);
  await page.click('#play-toggle');
  assert.equal(await page.getAttribute('.lp-example', 'd'), '');
  await page.click('#share-open');
  assert.equal(await page.inputValue('#share-link'), lesson + '?a=2&h=-2.4&k=1.5');
  await page.keyboard.press('Escape');
  await page.click('#mode-task');
  await answer(page, '−2,4', '1.5');
  await result(page, true);
  // Перезагрузка продолжает упражнение. При новом входе по исходной
  // ссылке учителя открывается исходный график без нашей попытки.
  await page.reload();
  await result(page, true);
  await page.goto(lesson + '?h=-2.5&a=-0.5&k=1.5');
  await visible(page, '#parameters');
  assert.equal(await page.inputValue('#param-h'), '-2.5');
  assert.equal(await page.isVisible('#lesson-result'), false);
  await page.fill('#param-a', '0');
  await page.selectOption('#inspect', 'vertex');
  await page.click('#inspect-go');
  assert.match(await caption(page), /нет вершины/);
  await page.click('#play-toggle');
  await page.goto(lesson + '?a=4&h=3&k=1');
  await visible(page, '#lesson-notice');
  assert.equal(await page.innerText('#lesson-formula'), formula);
  assert.equal(await page.inputValue('#answer-x'), '');
  await close();
}

async function phone(browser) {
  const { page, close } = await open(browser, { mobile: true, en: true });
  await visible(page, 'html.light[lang=en] #mode-explore:text("Explore")');
  await layout(page, true);
  await page.tap('#theme');
  assert.equal(await page.locator('html.light').count(), 0);
  await page.reload();
  await visible(page, '#mode-task:text("Task")');
  assert.equal(await page.locator('html.light').count(), 0);
  assert.match(await page.innerText('#dialog-status'), /unavailable/i);
  const start = await curve(page);
  if (engine === 'chromium') {
    const b = await page.getByRole('application').boundingBox();
    const cdp = await page.context().newCDPSession(page);
    const pinch = (type, dx) => cdp.send('Input.dispatchTouchEvent', {
      type, touchPoints: dx ? [-dx, dx].map((x, id) => ({ id, x: b.x + b.width / 2 + x, y: b.y + b.height / 2 })) : [],
    });
    await pinch('touchStart', 22);
    await pinch('touchMove', 42);
    await pinch('touchEnd', 0);
  } else await page.tap('#zoom-in');
  assert.notEqual(await curve(page), start);
  assert.equal(await page.inputValue('#answer-x'), '');
  await page.tap('#zoom-home');
  await mark(page, 3, 1, true);
  assert.equal(await page.inputValue('#answer-x'), '3');
  await page.tap('#lesson-check');
  await result(page, true);
  await page.tap('#more-task');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.tap('#answer-x');
  await page.setViewportSize({ width: 320, height: 345 }); // место, оставшееся над клавиатурой
  for (const id of ['#answer-x', '#answer-y']) {
    assert.equal(await page.getAttribute(id, 'inputmode'), 'decimal');
    assert.ok(await page.locator(id).evaluate(el => parseFloat(getComputedStyle(el).fontSize) >= 16));
  }
  await page.keyboard.type('2');
  await page.tap('#sign-x');
  assert.match(await page.inputValue('#answer-x'), /^[−-]2$/);
  await page.tap('#answer-y');
  await page.keyboard.type('3');
  await layout(page, true);
  await page.keyboard.press('Enter');
  await result(page, true);
  assert.match(await page.innerText('#lesson-result'), /correct/i);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.tap('#mode-explore');
  await layout(page, true);
  await page.selectOption('#inspect', 'point');
  await page.fill('#inspect-x', '1');
  await page.tap('#sign-inspect');
  await page.tap('#inspect-go');
  assert.match(await caption(page), /f\(−1\) =/);
  await close();
}

const phase = (page, name) => visible(page, '#lesson-tutor [data-phase="' + name + '"]');
const tutorText = page => page.innerText('#lesson-tutor .mf-tutor-progress');
const outcome = (page, name) => visible(page, '#lesson-tutor [data-outcome="' + name + '"]');
async function steps(page, count) {
  for (let i = 1; i <= count; i++) {
    assert.equal(await page.innerText('#frame-counter'), i + ' / ' + count);
    await page.click('#play-next');
  }
}

async function ask(page, text) {
  const input = page.locator('#lesson-dialog textarea');
  await input.fill(text);
  await input.press('Enter');
}

async function dialog(browser) {
  // На момент ввода первого вопроса в браузере уже нет сети.
  const { page, close } = await open(browser, { modules: ['dialog'], offline: true });
  const input = page.locator('#lesson-dialog textarea');
  await visible(page, '#lesson-dialog .mfd-status:text("Нет сети")');
  assert.equal(await page.isVisible('#dialog-status'), false);
  await layout(page);
  await ask(page, 'Завтра контрольная по параболам, я запутался');
  assert.equal(await page.innerText('.mfd-reply p'), await page.innerText('#task-prompt'));
  await ask(page, 'h = −2');
  assert.equal(await page.innerText('#lesson-formula'), formula, 'Задание закрепляет параметры и для диалога');
  await ask(page, 'Подсказка');
  await visible(page, '#lesson-player');
  const step = await caption(page);
  await page.click('#mode-explore');
  await ask(page, 'h = −2');
  assert.equal(await page.inputValue('#param-h'), '-2');
  assert.equal(await page.innerText('#lesson-formula'), 'y = (x + 2)² + 1');
  await ask(page, 'Всегда ли ветви вверх?');
  assert.ok(await page.getAttribute('.lp-example', 'd'));
  await page.click('#back-to-task');
  assert.equal(await page.innerText('#lesson-formula'), formula);
  assert.equal(await caption(page), step);
  await answer(page, 3, 1);
  await result(page, true);
  assert.match(await page.innerText('#lesson-result'), /с помощью/);
  const question = 'Незнакомый вопрос о параболе';
  await ask(page, question);
  assert.equal(await input.inputValue(), question);
  assert.equal(await page.evaluate(text => JSON.stringify(localStorage).includes(text), question), false);
  await page.click('#reset-open');
  await page.click('#reset-confirm');
  assert.equal(await input.inputValue(), '');
  await close();
}

// Верная точка сразу ведёт к вопросу о нуле. Начинаем по ссылке учителя
// с отключёнными хранилищами, без модуля диалога, только с клавиатурой.
async function confident(browser) {
  const { page, close } = await open(browser, {
    url: lesson + '?a=-0.5&h=-2&k=1', blocked: true, modules: ['tutor'],
  });
  await phase(page, 'ready');
  await page.press('#mode-task', 'Enter');
  await phase(page, 'initial');
  assert.equal(await page.innerText('#lesson-formula'), 'y = −0,5·(x + 2)² + 1');
  await page.getByRole('application').focus();
  for (const key of ['Home', 'ArrowLeft', 'ArrowLeft', 'ArrowUp', 'Enter']) {
    await page.keyboard.press(key);
  }
  assert.equal(await page.inputValue('#answer-x'), '-2');
  assert.equal(await page.inputValue('#answer-y'), '1');
  await page.press('#lesson-check', 'Enter');
  await phase(page, 'zero');
  await page.fill('#answer-x', '-2');
  await page.press('#answer-x', 'Enter');
  await phase(page, 'review');
  assert.match(await tutorText(page), /Обе проверки/);
  await steps(page, 1);
  await phase(page, 'transfer');
  assert.equal(await page.innerText('#lesson-formula'), 'y = −0,5·(x − 1)² − 2');
  await page.reload();
  await phase(page, 'ready');
  assert.equal(await page.inputValue('#answer-x'), '');
  await close();
}

// Две ошибки слева от нуля: на телефоне появляется разбор шкалы,
// после которого можно поправить ответ в том же задании.
async function axis(browser) {
  const { page, close } = await open(browser, {
    mobile: true, en: true, offline: true, modules: ['tutor', 'dialog'],
  });
  await phase(page, 'initial');
  await visible(page, '#lesson-dialog .mfd-status:text("Offline")');
  await page.setViewportSize({ width: 320, height: 640 });
  await layout(page, true);
  await mark(page, -3, 1, true);
  await page.tap('#lesson-check');
  await phase(page, 'axis');
  await mark(page, -3, 0, true);
  await page.tap('#lesson-check');
  await result(page, false);
  assert.match(await caption(page), /x-axis/);
  await inView(page, '.lesson-plot', '#player-caption');
  await layout(page, true);
  await steps(page, 3);
  await phase(page, 'axis');
  await mark(page, 3, 0, true);
  await page.tap('#lesson-check');
  await phase(page, 'zero');
  await answer(page, 3);
  await phase(page, 'review');
  assert.match(await tutorText(page), /direction and scale/);
  await inView(page, '.lesson-plot', '#player-caption');
  await steps(page, 2);
  await phase(page, 'transfer');
  await inView(page, '.lesson-plot', '#task-prompt');
  await mark(page, -2, 3, true);
  await page.tap('#lesson-check');
  await outcome(page, 'independent');
  await layout(page, true);
  await close();
}

// Правильная ось, неверный знак в скобках. Вопрос о выделении проходит
// через общий плеер. Продолжение и перезагрузка сохраняют контекст.
async function sign(browser) {
  const { page, close } = await open(browser, {
    url: lesson + '?mode=error', offline: true, modules: ['tutor', 'dialog'],
  });
  await phase(page, 'initial');
  assert.equal(await page.textContent('.lp-coords'), '(−3; 1)');
  await page.click('#lesson-check');
  await phase(page, 'axis');
  await answer(page, 3);
  await phase(page, 'zero');
  await answer(page, -3);
  await phase(page, 'review');
  assert.match(await tutorText(page), /знаком сдвига/);
  const step = await caption(page);
  assert.match(step, /x = −3.+y = 37/);
  await mark(page, -2, 0);
  assert.match(await page.innerText('.mfd-selection'), /Ось x/);
  await page.click('#zoom-in');
  const zoomed = await curve(page);
  await page.click('#dialog-open');
  assert.equal(await page.locator('#lesson-dialog textarea:focus').count(), 1);
  await ask(page, 'Почему здесь так?');
  assert.match(await caption(page), /Ось x/);
  assert.equal(await page.isVisible('.mfd-reply'), false, 'Общий ответ выводится один раз');
  assert.ok(await page.locator('.lp-axis.lp-lit').count());
  await ask(page, 'Продолжить');
  assert.equal(await caption(page), step);
  assert.equal(await curve(page), zoomed);
  assert.equal(await page.innerText('#play-toggle'), 'Пауза');
  await page.click('#mode-explore');
  await phase(page, 'exploring');
  await page.fill('#param-h', '-1.5');
  assert.equal(await page.innerText('#lesson-formula'), 'y = (x + 1,5)² + 1');
  await page.click('#back-to-task');
  await phase(page, 'review');
  assert.equal(await page.innerText('#lesson-formula'), formula);
  assert.equal(await caption(page), step);
  assert.equal(await curve(page), zoomed);
  await page.click('#play-toggle');
  await steps(page, 3);
  await phase(page, 'transfer');
  // Масштаб исходный уже при выдаче задачи с другими числами.
  await mark(page, -2, 3);
  assert.equal(await page.inputValue('#answer-y'), '3');
  if (engine !== 'chromium') await page.context().setOffline(false);
  await page.reload();
  await phase(page, 'transfer');
  assert.equal(await page.textContent('.lp-coords'), '(−2; 3)');
  assert.equal(await page.isVisible('#lesson-result'), false);
  await page.click('#lesson-check');
  await outcome(page, 'independent');
  await page.click('#lesson-tutor [data-action=extra]');
  await phase(page, 'extra');
  await ask(page, 'Где вершина?');
  assert.match(await caption(page), /\(1; −2\)/);
  await answer(page, 1, -2);
  await outcome(page, 'guided');
  await page.click('#lesson-tutor [data-action=finish]');
  await phase(page, 'finished');
  await visible(page, '#parameters');
  await close();
}

// Скрипт mount загрузился, но асинхронный import не удался. После появления
// преподавателя не теряем уже начатую самостоятельную практику.
async function interruptedLoad(browser) {
  const { page, close } = await open(browser, { modules: ['tutor', 'dialog'], offline: true, missingView: true });
  await visible(page, '#lesson-task[data-kind=vertex]');
  await answer(page, 3, 1);
  await result(page, true);
  await page.click('#more-task');
  await mark(page, -2, 3);
  await page.unroute(tutorView);
  if (engine !== 'chromium') await page.context().setOffline(false);
  await page.reload();
  await phase(page, 'external');
  assert.equal(await page.textContent('.lp-coords'), '(−2; 3)');
  assert.equal(await page.innerText('#lesson-formula'), 'y = −(x + 2)² + 3');
  await page.click('#lesson-check');
  await result(page, true);
  await visible(page, '#more-task');
  await close();
}

(async () => {
  assert.equal(pageFile, '/pages/lesson.html');
  const executablePath = engine === 'chromium' ? process.env.CHROMIUM_PATH || undefined : undefined;
  const browser = await playwright[engine].launch({ executablePath, headless: true });
  try {
    for (const test of [practice, storage, linksAndModel, phone, dialog, confident, axis, sign, interruptedLoad]) {
      await test(browser);
      console.log('Занятие — ' + test.name + ' ✓');
    }
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
