// Из корня репозитория с Playwright: CHROMIUM_PATH=/path/to/chromium node tests/lesson-gms-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const root = path.join(__dirname, '..');
const parabola = fs.readFileSync(path.join(root, 'data/examples/vershina-paraboly.gms'), 'utf8');
const read = page => page.evaluate(() => lesson.getState());

async function mount(browser, source, { touch = false, clock = false, legacy = false } = {}) {
  const page = await browser.newPage({
    viewport: touch ? { width: 320, height: 740 } : { width: 910, height: 765 },
    isMobile: touch, hasTouch: touch, deviceScaleFactor: touch ? 2 : 1,
  });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  if (clock) {
    await page.clock.install({ time: new Date('2026-01-01T12:00:00Z') });
    await page.clock.pauseAt(new Date('2026-01-01T12:00:01Z'));
  }
  await page.route('**/*', route => {
    const { host, pathname } = new URL(route.request().url());
    if (legacy && host === 'cdn.jsdelivr.net' && /^katex\.min\.(css|js)$/.test(path.basename(pathname))) {
      return route.fulfill({ path: path.join(root, 'assets/lib/katex', path.basename(pathname)) });
    }
    if (host !== 'mathframe.test') {
      errors.push('Неожиданный внешний запрос ' + host);
      return route.abort();
    }
    if (pathname === '/') return route.fulfill({
      contentType: 'text/html',
      body: '<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1"><main style="margin:0 22px"></main>',
    });
    return route.fulfill({ path: path.join(root, pathname) });
  });
  await page.goto('http://mathframe.test/');
  await page.evaluate(async ({ source, legacy }) => {
    const { mountScene } = await import('/assets/js/gms-embed.js');
    window.changes = [];
    window.taps = [];
    const hooks = legacy ? {} : {
      onLessonReady(controls) { window.lesson = controls; },
      onSelect(hit) { taps.push(hit); },
    };
    window.view = await mountScene(document.querySelector('main'), source, {
      ...hooks, flush: true,
      onVar(name, value) { changes.push([name, value]); },
      onLoad() { window.loaded = true; },
    });
  }, { source, legacy });
  await page.waitForFunction(() => window.loaded, null, { timeout: 5000 });
  await page.context().setOffline(true);
  return { page, frame: page.frameLocator('iframe'), errors };
}

async function checkParabola(browser, touch) {
  const { page, frame, errors } = await mount(browser, parabola, { touch });
  assert.deepEqual(await read(page), {
    paused: false, step: 1, selection: null,
    values: { a: 1, h: 2, k: 1 }, camera: { x: 0, y: 0, zoom: 1 },
  });
  assert.equal(await frame.locator('body').evaluate(b => b.scrollWidth <= b.clientWidth), true);
  assert.equal(await page.evaluate(() => {
    const snapshot = lesson.getState();
    snapshot.values.a = 0;
    const bad = [null, [], {}, { h: 3, k: 6 }, { a: -2.1 }, { h: 2.01 }, { k: '3' },
      { a: NaN }, { a: Infinity }, { a: 0.10000000001 }, { 'gr.x': 1 }, { h: 3, other: 2 },
      { get h() { throw new Error('Вычисляемое поле не должно читаться'); } }];
    return bad.every(v => !lesson.setParams(v)) && lesson.getState().values.a === 1;
  }), true);
  assert.deepEqual((await read(page)).values, { a: 1, h: 2, k: 1 });
  assert.equal(await page.evaluate(() => {
    lesson.pause();
    return lesson.setParams({ a: -1.5, h: 3, k: -2 });
  }), true);
  assert.match(await frame.locator('#infoText').innerText(), /\(3,0, −2,0\)/);
  assert.deepEqual(await frame.getByRole('slider').evaluateAll(nodes => nodes.map(n => n.value)), ['-1.5', '3', '-2']);
  const box = await frame.locator('canvas').boundingBox();
  const tap = (x, y) => touch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y);
  await tap(box.x + box.width * 0.65, box.y + box.height * 2 / 3);
  const selected = (await read(page)).selection;
  assert.equal(selected.kind, 'function');
  assert.equal(selected.name, 'gr');
  assert(Math.abs(selected.x - 3) < 0.05 && Math.abs(selected.y + 2) < 0.05);
  await tap(box.x + box.width * 0.25, box.y + box.height / 2);
  assert.equal((await read(page)).selection.kind, 'field');
  if (!touch) {
    await page.mouse.down();
    await page.mouse.move(box.x + 120, box.y + 100);
    await page.mouse.up();
    assert.equal(await page.evaluate(() => taps.length), 2, 'Перетаскивание не выбирает точку');
  }

  // Ползунок работает на паузе, публикации доходят до родителя.
  const slider = frame.getByRole('slider', { name: 'a', exact: true });
  await slider.press('ArrowRight');
  assert.equal((await read(page)).values.a, -1.4);
  await slider.press('End');
  await page.waitForFunction(() => changes.some(([key, v]) => key === 'a' && v === 2));
  assert.equal((await read(page)).paused, true);
  await page.evaluate(() => lesson.setParams({ a: 0 }));
  assert.match(await frame.locator('#infoText').innerText(), /Вершины параболы нет/);
  assert.deepEqual(await page.evaluate(() => {
    lesson.resume();
    const snapshot = lesson.getState();
    view.destroy();
    return [snapshot.paused, lesson.getState(), lesson.setParams({ a: 1 }), !!document.querySelector('iframe')];
  }), [false, null, false, false]);
  assert.deepEqual(errors, []);
  await page.close();
}

async function checkClock(browser) {
  const { page, frame, errors } = await mount(browser, `[
    float ticks = 0; float elapsed = 0; float v = 0; float done = 0;
    new Point { name = "P"; pos = (0,0); dynamic = false }
    new UI { type = slider; variable = v; min = 0; max = 1; step = 0.1 }
    new Publish { name = "v"; value = v * 2 }
    new Publish { name = "ticks"; value = ticks }
    new Publish { name = "elapsed"; value = elapsed }
    new Publish { name = "done"; value = done }
    Start { animate("v", 1, 1); wait(0.25); done = 1; }
    Update { ticks = ticks + 1; elapsed = time; }
  ]`, { clock: true });
  await page.clock.runFor(100);
  await page.evaluate(() => { lesson.pause(); lesson.pause(); });
  const paused = await read(page);
  assert(paused.values.v > 0 && paused.values.ticks > 1);
  assert.equal(await page.evaluate(() => lesson.setParams({ v: 0.5 })), false, 'Выражение только для чтения');
  await page.clock.runFor(500);
  assert.deepEqual(await read(page), paused);
  const box = await frame.locator('canvas').boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  assert.equal((await read(page)).selection.name, 'P');
  await frame.locator('canvas').evaluate(canvas => {
    const r = canvas.getBoundingClientRect();
    canvas.dispatchEvent(new WheelEvent('wheel', {
      deltaY: -120, clientX: r.x + r.width * 0.7, clientY: r.y + r.height / 2, cancelable: true,
    }));
    window.geocompilerSetStep(2);
  });
  const adjusted = await read(page);
  assert.equal(adjusted.step, 2);
  assert(adjusted.camera.x > 0 && adjusted.camera.zoom > 1);
  await page.evaluate(() => { lesson.resume(); lesson.resume(); });
  await page.clock.runFor(80);
  const running = await read(page);
  assert.deepEqual(running.camera, adjusted.camera);
  assert.equal(running.step, 2);
  assert.equal(running.values.done, 0);
  assert(running.values.elapsed > paused.values.elapsed && running.values.elapsed < 0.25);
  assert(running.values.v > paused.values.v && running.values.v < 0.5);
  await page.clock.runFor(120);
  assert.equal((await read(page)).values.done, 1);
  assert.deepEqual(errors, []);
  await page.close();
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, headless: true });
  try {
    await checkParabola(browser, false);
    await checkParabola(browser, true);
    await checkClock(browser);
    const { page, frame, errors } = await mount(browser, parabola, { legacy: true });
    assert.match(await frame.locator('#infoText').innerText(), /Вершина параболы/);
    await page.waitForFunction(() => changes.length === 3);
    const audit = require('../tools/reference-audit/batches/school-quadratics.json').gms['vershina-paraboly'];
    const [{ index, value }] = audit.actions;
    await frame.getByRole('slider').nth(index).evaluate((el, v) => {
      el.value = v;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }, value);
    assert.match(await frame.locator('#infoText').innerText(), new RegExp(audit.expect));
    assert.deepEqual(errors, []);
    console.log('GMS — пауза, сценарий, параметры, мышь, касания, офлайн и прежнее встраивание проверены.');
  } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
