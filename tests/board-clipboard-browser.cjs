// CHROMIUM_PATH=/usr/bin/chromium node tests/board-clipboard-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport: { width: 1300, height: 900 }, reducedMotion: 'no-preference' });
        page.setDefaultTimeout(12000);
        const errors = [];
        page.on('pageerror', err => { if (err.message !== 'firebase is not defined') errors.push(err.message); });
        await page.addInitScript(() => localStorage.setItem('mf-consent', 'no'));
        await page.route('**/*', route => {
            const url = new URL(route.request().url());
            if (url.host !== 'mathframe.test') return route.abort();
            const file = path.join(__dirname, '..', url.pathname);
            if (!fs.statSync(file, { throwIfNoEntry:false })?.isFile()) return route.fulfill({ status:404 });
            if (url.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
            const body = fs.readFileSync(file, 'utf8').replace('    restoreContentView();', `
                window.clipTest = {
                    ready: () => W > 100 && !previewPending,
                    read: () => ({ all: items, visible: items.filter(inView), selected: selItems(), page: curPage })
                };
                restoreContentView();`);
            return route.fulfill({ contentType:'application/javascript', body });
        });
        await page.goto('http://mathframe.test/pages/board.html');
        const ready = () => page.waitForFunction(() => window.clipTest?.ready());
        const read = () => page.evaluate(() => clipTest.read());
        const shortcut = key => page.keyboard.press('Control+' + key);
        const drag = async (x1, y1, x2, y2) => {
            await page.mouse.move(x1, y1);
            await page.mouse.down();
            await page.mouse.move(x2, y2, { steps: 6 });
            await page.mouse.up();
        };
        await ready();
        await page.click('#bdPageAdd');
        await page.click('[data-tool=pen]');
        await page.click('[data-c="#e5484d"]');
        await drag(200, 230, 400, 230);
        await page.click('[data-c="#3e8bff"]');
        await drag(200, 300, 400, 300);
        await shortcut('a');
        await shortcut('g');
        const original = await read();
        assert.equal(original.visible.length, 2);
        assert.ok(original.visible[0].gr);
        const colors = original.visible.map(it => it.c);
        assert.notEqual(colors[0], colors[1]);

        // Дублирование не должно объединять группы или менять порядок слоёв.
        await shortcut('d');
        const duplicate = await read();
        assert.equal(duplicate.visible.length, 4);
        assert.deepEqual(duplicate.visible.slice(2).map(it => it.c), colors);
        const copyGroup = duplicate.selected[0].gr;
        assert.ok(copyGroup && copyGroup !== original.visible[0].gr);
        assert.ok(duplicate.selected.every(it => it.gr === copyGroup));
        await drag(310, 260, 730, 435);
        await page.mouse.click(100, 550);
        await page.mouse.click(300, 300);
        assert.equal((await read()).selected.length, 2);

        // Нажали на верхний слой первым. Порядок вставки должен остаться прежним.
        await shortcut('c');
        await page.click('#bdPagePrev');
        await shortcut('v');
        const pasted = await read();
        assert.equal(pasted.page, 'p1');
        assert.equal(pasted.all.length, 6);
        assert.deepEqual(pasted.visible.map(it => it.c), colors);
        assert.equal(pasted.selected.length, 2);
        const gr = pasted.visible[0].gr;
        assert.ok(gr && gr !== copyGroup && gr !== original.visible[0].gr);
        assert.equal(pasted.visible[1].gr, gr);
        await shortcut('z');
        assert.equal((await read()).visible.length, 0);
        await shortcut('y');
        assert.deepEqual((await read()).visible, pasted.visible);
        await page.reload();
        await ready();
        assert.deepEqual((await read()).visible, pasted.visible);
        await page.click('#bdPageNext');
        assert.equal((await read()).visible.length, 4);
        assert.deepEqual(errors, []);
        console.log('Board clipboard groups, layers and pages OK');
    } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
