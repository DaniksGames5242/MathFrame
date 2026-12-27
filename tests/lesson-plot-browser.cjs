// Из корня репозитория с Playwright: CHROMIUM_PATH=/path/to/chromium node tests/lesson-plot-browser.cjs
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');

async function exercise(browser, mobile) {
  const width = mobile ? 280 : 740, height = mobile ? 270 : 432;
  const page = await browser.newPage({ viewport: { width, height }, hasTouch: mobile, isMobile: mobile });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    if (url.origin !== 'http://mathframe.test') return route.abort();
    if (url.pathname !== '/') return route.fulfill({ path: path.join(__dirname, '..', url.pathname) });
    return route.fulfill({ contentType: 'text/html', body: `
      <!DOCTYPE html><html lang="${mobile ? 'en' : 'ru'}" class="${mobile ? 'light' : ''}">
      <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
      <link rel="stylesheet" href="/assets/css/common.css"><link rel="stylesheet" href="/assets/css/lesson-plot.css">
      <body style="padding:0"><div id="board" style="height:100vh"></div>
      <script type="module">
        import { createPlayer } from './assets/js/lesson/player.mjs';
        import { mountPlot } from './assets/js/lesson/plot.mjs';
        window.player = createPlayer({lang: document.documentElement.lang});
        window.plot = mountPlot(document.getElementById('board'), c => {
          const result = player.run(c);
          if (!result.ok) throw new Error(result.error);
        });
        player.on(e => plot.render(e.state));
        plot.render(player.getState());
      </script>` });
  });
  await page.goto('http://mathframe.test/');
  const run = async command => {
    const result = await page.evaluate(c => player.run(c), command);
    assert.ok(result.ok, result.error);
    return result;
  };
  const state = () => page.evaluate(() => player.getState());
  const board = page.locator('.lesson-plot');
  const unit = Math.min(width, height) / 12;
  const tap = (x, y) => {
    const args = [width / 2 + x * unit, height / 2 - y * unit];
    return mobile ? page.touchscreen.tap(...args) : page.mouse.click(...args);
  };
  const ask = (kind, params, extra) => run({
    type: 'ask', task: { id: kind, kind, prompt: kind, ...extra }, ...(params ? { params } : {}),
  });

  await ask('vertex');
  assert.equal(await board.getAttribute('viewBox'), `0 0 ${width} ${height}`);
  assert.equal(await board.locator('.lp-dot').count(), 0, 'No hint on entry');
  const numbers = await board.locator('.lp-number').allTextContents();
  for (const n of ['−5', '−3', '0', '3', '5']) assert.ok(numbers.includes(n), n);
  await tap(-3.1, 1.08);
  assert.deepEqual((await state()).point, { x: -3, y: 1 });
  assert.equal((await state()).attempts, 0, 'Choosing does not submit');
  if (!mobile) {
    await page.mouse.move(width / 2 - 3 * unit, height / 2 - unit);
    await page.mouse.down();
    await page.mouse.move(width / 2 + unit, height / 2 - 2 * unit, { steps: 4 });
    assert.equal(await board.locator('.lp-coords').textContent(), '(1; 2)');
    await page.mouse.up();
    assert.deepEqual((await state()).point, { x: 1, y: 2 });
  }
  await tap(3, 1);
  assert.equal((await state()).assisted, false, 'A tap on the vertex is a draft answer');
  assert.ok((await run({ type: 'answer', answer: (await state()).point })).correct);
  assert.equal(await board.locator('.lp-coords').count(), 1, 'No duplicate labels');
  await tap(-3, -3);
  assert.deepEqual((await state()).point, { x: 3, y: 1 }, 'A checked answer stays in place');
  await tap(2, 2);
  assert.equal((await state()).selection, 'curve');

  await ask('vertex');
  await run({ type: 'explain', id: 'shift', frames: [
    { text: 'h', objects: ['h', 'axisX'], duration: 10000 },
    { text: 'k', objects: ['k', 'axisY'], duration: 10000 },
  ] });
  assert.equal(await board.locator('.lp-shift').count(), 1);
  await tap(2, 2);
  assert.equal((await state()).selection, 'curve');
  assert.equal((await state()).player.status, 'paused');
  assert.equal((await state()).point, null);
  await tap(2, 2);
  assert.deepEqual((await state()).point, { x: 2, y: 2 }, 'A tap while paused is a draft');

  await ask('axis');
  await tap(-3, 2);
  assert.deepEqual((await state()).point, { x: -3, y: 0 });
  await ask('vertex', { a: -0.5, h: 2.5, k: -1 });
  await tap(2.5, -1);
  assert.deepEqual((await state()).point, { x: 2.5, y: -1 });
  assert.equal(await board.locator('.lp-coords').textContent(), mobile ? '(2.5, −1)' : '(2,5; −1)');
  await board.focus();
  for (const key of ['Shift+ArrowLeft', 'ArrowUp', 'Enter']) await page.keyboard.press(key);
  assert.deepEqual((await state()).point, { x: 2.4, y: 0 });
  assert.equal((await state()).attempts, 0);

  const base = { a: 1, h: 3, k: 1 };
  await ask('value', base, { x: 2 });
  await run({ type: 'answer', answer: 2 });
  assert.equal(await board.locator('.lp-dot.lp-focus').count(), 1);
  await run({ type: 'clearTask' });
  for (const [x, y, name] of [[-2, 0, 'axisX'], [0, -3, 'axisY'], [2, 2, 'curve'], [3, 1, 'vertex']]) {
    await tap(x, y);
    assert.equal((await state()).selection, name);
  }
  await run({ type: 'inspect', object: 'symmetry' });
  assert.equal(await board.locator('.lp-symmetry').count(), 1);
  assert.equal(await board.locator('.lp-dot').count(), 0, 'An answer replaces the old selection');
  await run({ type: 'inspect', object: 'point', x: 1 });
  assert.equal(await board.locator('.lp-coords').textContent(), mobile ? '(1, 5)' : '(1; 5)');
  await run({ type: 'counterexample', claim: 'alwaysUp' });
  assert.ok(await board.locator('.lp-example').getAttribute('d'));
  assert.deepEqual((await state()).params, base);
  await run({ type: 'resume' });
  assert.equal(await board.locator('.lp-example').getAttribute('d'), '');
  await run({ type: 'set', params: { a: 0 } });
  assert.match(await board.locator('.lp-curve:not(.lp-example)').getAttribute('d'), /^M0 [0-9.]+H/);
  await tap(3, 1);
  assert.equal((await state()).selection, 'curve', 'A horizontal line has no vertex');

  await run({ type: 'reset' });
  if (mobile) {
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, dx) => cdp.send('Input.dispatchTouchEvent', {
      type, touchPoints: dx ? [-dx, dx].map((x, id) => ({ id, x: width / 2 + x, y: height / 2 })) : [],
    });
    await touch('touchStart', 25);
    await touch('touchMove', 50);
    await touch('touchEnd', 0);
    assert.ok(Math.abs((await state()).camera.zoom - 2) < 0.02);
  } else {
    await page.mouse.move(160, 120);
    await page.mouse.down();
    await page.mouse.move(160 + unit, 120 + unit, { steps: 4 });
    await page.mouse.up();
    const pan = (await state()).camera;
    assert.ok(Math.abs(pan.x + 1) < 1e-6 && Math.abs(pan.y - 1) < 1e-6 && pan.zoom === 1);
    await board.focus();
    await page.keyboard.press('Home');
    await page.mouse.move(width / 2 + unit, height / 2);
    await page.keyboard.down('Control');
    await page.mouse.wheel(0, -120);
    await page.keyboard.up('Control');
    await page.waitForFunction(() => player.getState().camera.zoom > 1);
    const camera = (await state()).camera;
    assert.ok(Math.abs(camera.x + 1 / camera.zoom - 1) < 1e-6, 'Zoom anchored at the pointer');
  }
  assert.equal((await state()).point, null, 'A gesture must not submit or mark a point');
  await board.focus();
  await page.keyboard.press('Home');
  assert.deepEqual((await state()).camera, { x: 0, y: 0, zoom: 1 });
  await page.setViewportSize({ width: 420, height: 360 });
  await page.waitForFunction(() => document.querySelector('.lesson-plot').getAttribute('viewBox') === '0 0 420 360');
  await page.evaluate(() => { plot.destroy(); player.destroy(); });
  assert.equal(await board.count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true });
  try {
    for (const mobile of [false, true]) {
      await exercise(browser, mobile);
      console.log('Lesson plot passed (' + (mobile ? 'touch' : 'desktop') + ')');
    }
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
