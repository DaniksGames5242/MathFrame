// CHROMIUM_PATH=/usr/bin/chromium node tests/board-raster-browser.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
    try {
        const page = await browser.newPage({ viewport: { width: 1100, height: 850 } });
        await page.addInitScript(() => localStorage.setItem('mf-consent', 'no'));
        const errors = [];
        page.on('pageerror', e => { if (e.message !== 'firebase is not defined') errors.push(e.message); });
        await page.route('**/*', route => {
            const u = new URL(route.request().url());
            if (u.host !== 'mathframe.test') return route.abort();
            const file = path.join(__dirname, '..', u.pathname);
            if (!fs.existsSync(file)) return route.fulfill({ status: 404 });
            if (u.pathname !== '/assets/js/board.js') return route.fulfill({ path: file });
            const body = fs.readFileSync(file, 'utf8').replace('    const sharedId = (params.get', `
                window.rasterTest = {
                    ready: () => W > 100 && !previewPending,
                    init: list => { items = list; view = { x: 100, y: 0, k: 1.5 }; bg = 'none'; render(); },
                    all: () => items, region:()=>!!cutArea, history:()=>undo.length, picked: selItems, hit,
                    loaded: () => items.every(i => i.t !== 'img' || getImg(i).naturalWidth > 0),
                    xy: (x, y) => { const p = toScreen(x, y), r = stage.getBoundingClientRect();
                        return [r.left + p.x * uiZ, r.top + p.y * uiZ]; }
                };
                const sharedId = (params.get`);
            return route.fulfill({ contentType: 'application/javascript', body });
        });
        await page.goto('http://mathframe.test/pages/board.html');
        await page.waitForFunction(() => window.rasterTest?.ready());
        const original = await page.evaluate(() => {
            const cv = document.createElement('canvas');
            cv.width = 300; cv.height = 140;
            const c = cv.getContext('2d');
            c.fillStyle = '#2266ff'; c.fillRect(0, 0, 300, 140);
            const list = [
                { id: 'photo', z: 1, t: 'img', x: 220, y: 80, w: 300, h: 140, src: cv.toDataURL() },
                { id: 'line', z: 2, t: 'line', x1: 230, y1: 120, x2: 510, y2: 120, w: 6, c: 'contrast' },
                { id: 'text', z: 3, t: 'text', x: 230, y: 150, text: 'Текст для проверки', s: 30, w: 0, c: '#ff0000' },
                { id: 'locked', z: 4, t: 'line', x1: 270, y1: 110, x2: 340, y2: 110, w: 3, c: '#00ff00', lk: 1 },
                { id: 'other', z: 5, t: 'line', x1: 270, y1: 130, x2: 340, y2: 130, w: 3, c: 'ink', pg: 'p2' },
            ];
            rasterTest.init(list); return list;
        });
        const loaded = () => page.waitForFunction(() => rasterTest.loaded());
        const drag = async (x1, y1, x2, y2) => {
            const [a, b] = await page.evaluate(v => [rasterTest.xy(v[0],v[1]),rasterTest.xy(v[2],v[3])], [x1, y1, x2, y2]);
            await page.mouse.move(...a); await page.mouse.down();
            await page.mouse.move(...b, {steps: 6}); await page.mouse.up();
        };
        await loaded();
        const button = page.locator('#bdPartial');
        assert.equal(await button.isVisible(), false);
        await page.locator('[data-tool=select]').click();
        await button.click();
        assert.equal(await button.getAttribute('aria-pressed'), 'true');
        await drag(385, 205, 310, 100);
        await loaded();
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), original);
        assert.equal(await page.evaluate(() => rasterTest.region()), true);
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate(() => rasterTest.region()), false);
        await drag(385, 205, 310, 100);
        const mid = await page.evaluate(() => rasterTest.xy(345,150));
        await page.mouse.click(...mid);
        await page.mouse.down();
        await page.mouse.move(mid[0]+30,mid[1]+30);
        await page.mouse.move(...mid);
        await page.mouse.up();
        assert.equal(await page.evaluate(() => rasterTest.history()), 0);
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), original);
        await drag(345, 150, 490, 260);
        await loaded();
        const parts = await page.evaluate(() => rasterTest.picked());
        assert.equal(parts.length, 3);
        assert.ok(parts.every(it => it.t === 'img' && it.raster && it.x >= 454 && it.x + it.w <= 531));
        const cut = await page.evaluate(() => rasterTest.all());
        assert.equal(cut.length, 8);
        assert.deepEqual(cut.filter(i => i.lk || i.pg), original.slice(3));
        assert.deepEqual(await page.evaluate(async () => {
            const photo = rasterTest.all().find(it => it.id === 'photo');
            const im = new Image(); im.src = photo.src; await im.decode();
            const g = document.createElement('canvas').getContext('2d');
            g.drawImage(im,0,0);
            const alpha = x => g.getImageData(x, 60, 1, 1).data[3];
            return [alpha(20), alpha(120), alpha(290)];
        }), [255, 0, 255]);
        assert.deepEqual(await page.evaluate(() => {
            const photo = rasterTest.all().find(it => it.id === 'photo');
            return [rasterTest.hit(photo, 240, 140, 0), rasterTest.hit(photo, 340, 140, 0)];
        }), [true, false]);
        assert.ok(await page.evaluate(() => rasterTest.picked().every(i => i.x > 430)));
        await page.keyboard.press('Delete');
        assert.equal(await page.evaluate(() => rasterTest.all().length), 5);
        for (let i=0; i<2; i++) await page.keyboard.press('Control+z');
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), original);
        await page.keyboard.press('Control+Shift+z');
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), cut);
        await loaded();
        await drag(462, 225, 498, 302);
        await page.keyboard.press('ArrowRight');
        assert.equal(await page.evaluate(() => rasterTest.picked().length), 3);
        await page.keyboard.press('Control+z');
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), cut);
        await page.keyboard.press('Control+z');
        await button.click();
        await drag(180, 95, 322, 138);
        assert.deepEqual(await page.evaluate(() => rasterTest.picked().map(it => it.id)), ['photo', 'line']);
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), original);
        await page.locator('[data-tool=eraser]').click();
        await page.locator('#bdPixelEraser').click();
        await loaded();
        await drag(305, 95, 305, 190);
        await loaded();
        assert.deepEqual(await page.evaluate(() => {
            const photo = rasterTest.all().find(it => it.id === 'photo');
            const line = rasterTest.all().find(it => it.id === 'line');
            return [photo.raster, line.raster, rasterTest.hit(photo, 305, 105, 0), rasterTest.hit(line, 305, 120, 0),
                rasterTest.hit(photo, 350, 105, 0), rasterTest.hit(line, 350, 120, 0)];
        }), [true, true, false, false, true, true]);
        await page.keyboard.press('Control+z');
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), original);
        // Обычный ластик не удаляет исходное фото, но удаляет по непрозрачным
        // пикселям фигуру, ставшую растром после прохода пиксельного ластика.
        await page.locator('#bdPixelEraser').click();
        await loaded();
        const tap = async (x,y) => page.mouse.click(...await page.evaluate(([x,y]) => rasterTest.xy(x,y),[x,y]));
        await tap(310, 95);
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), original);
        await page.locator('#bdPixelEraser').click();
        await drag(305, 95, 305, 140);
        await loaded();
        const erased = await page.evaluate(() => rasterTest.all());
        await page.locator('#bdPixelEraser').click();
        await tap(305,120);
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), erased, 'попадание в пустой вырез');
        await tap(360,120);
        assert.deepEqual(await page.evaluate(() => rasterTest.all().map(i => i.id)), ['text','locked','other']);
        await page.keyboard.press('Control+z');
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), erased);
        await page.keyboard.press('Control+Shift+z');
        assert.deepEqual(await page.evaluate(() => rasterTest.all().map(i => i.id)), ['text','locked','other']);
        await page.keyboard.press('Control+z');
        await page.keyboard.press('Control+z');
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), original);
        const thin = await page.evaluate(() => {
            const cv = document.createElement('canvas');
            cv.width = 120; cv.height = 80;
            const g = cv.getContext('2d');
            g.fillRect(0,40,120,1);
            const raster = { t:'img', raster:true, id:'thin', z:1, x:245, y:80,
                w:120, h:80, rot:Math.PI/2, src:cv.toDataURL() };
            rasterTest.init([raster]);
            return raster;
        });
        await loaded();
        await drag(277,105,279,145);
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), [thin]);
        await tap(300,120); // центр не на линии, край ластика задевает её
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), []);
        await page.keyboard.press('Control+z');
        await loaded();
        await page.mouse.move(...await page.evaluate(() => rasterTest.xy(272,120)));
        await page.mouse.down();
        await page.mouse.move(...await page.evaluate(() => rasterTest.xy(340,120)));
        await page.mouse.up();
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), []);
        await page.keyboard.press('Control+z');
        assert.deepEqual(await page.evaluate(() => rasterTest.all()), [thin]);
        assert.deepEqual(errors, []);
        console.log('Raster selection, undo/redo, photo protection, pixel erasing and fast raster erasing passed.');
    } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
