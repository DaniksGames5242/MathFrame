// CHROMIUM_PATH=/usr/bin/chromium node tests/board-text-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport: { width: 1300, height: 900 }, reducedMotion: 'reduce' });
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
            const body = fs.readFileSync(file, 'utf8').replace('    const sharedId = (params.get', `
                window.testText = {
                    ready: () => W > 100 && !previewPending,
                    all: () => items,
                    screen: it => toScreen(it.x, it.y),
                    draft: () => serializeEd(textEd.ed).text,
                    layout: it => layoutText(it),
                    grip: id => handles().find(h => h.id === id),
                    zoom() { view = { x: 0, y: 0, k: 1.25 }; render(); }
                };
                const sharedId = (params.get`);
            return route.fulfill({ contentType:'application/javascript', body });
        });
        await page.goto('http://mathframe.test/pages/board.html');
        await page.waitForFunction(() => window.testText?.ready());
        await page.evaluate(() => testText.zoom());
        const el = selector => page.locator(selector), mouse = page.mouse, key = page.keyboard;
        const tool = id => el('[data-tool="' + id + '"]').click();
        const canvas = await el('#bdCanvas').boundingBox();
        const hit = (x,y) => mouse.click(canvas.x + x, canvas.y + y);
        const drag = async (x,y,dx,dy) => {
            await mouse.move(x,y); await mouse.down();
            await mouse.move(x+dx, y+dy, {steps:5}); await mouse.up();
        };
        const frame = () => el('.bd-text-frame').boundingBox();
        const moveGrip = async (id,dx,dy) => {
            const b = await el('.bd-text-grip[data-handle="' + id + '"]').boundingBox();
            await drag(b.x + b.width/2, b.y + b.height/2, dx, dy);
        };
        const moveSelection = async (id, dx, dy) => {
            const pt = await page.evaluate(id => testText.grip(id), id);
            await drag(canvas.x + pt.x, canvas.y + pt.y, dx,dy);
        };
        const all = () => page.evaluate(() => testText.all());
        const layout = it => page.evaluate(it => testText.layout(it), it);
        const draft = () => page.evaluate(() => testText.draft());
        const done = () => key.press('Control+Enter');
        const near = (a,b) => assert.ok(Math.abs(a-b) < 1.5, a + ' vs ' + b);
        const setFont = async n => { await el('#bdFontSize').fill(String(n)); await key.press('Enter'); };

        await tool('text');
        await setFont(20);
        await hit(330,145);
        const first = 'В прямоугольном треугольнике катеты равны 3 и 4. Найдите гипотенузу.';
        const second = 'Укажите ответ.';
        await key.insertText(first);
        assert.ok((await frame()).height > 40);
        await key.press('Enter'); await key.press('Enter');
        await key.insertText(second);
        const text = first + '\n\n' + second;
        assert.equal(await draft(), text);
        const broad = await frame();
        await moveGrip('se', -188, 58);
        const narrow = await frame();
        near(broad.width - narrow.width,188);
        assert.ok(narrow.height > broad.height);
        near(await el('.bd-text').evaluate(e => parseFloat(getComputedStyle(e).fontSize)),25);
        const corner = await el('.bd-text-grip[data-handle="se"]').boundingBox();
        assert.ok(corner.x > narrow.x + narrow.width && corner.y > narrow.y + narrow.height);
        await done();
        const [it] = await all();
        assert.equal(it.text, text);
        assert.equal(it.s, 20);
        const box = await layout(it);
        near(box.w*1.25, narrow.width); near(box.h*1.25, narrow.height);
        assert.ok(box.lines.some(l => !l.segs.length));
        assert.ok(box.lines.every(l => l.w <= it.tw));
        await tool('select'); await hit(355,161);
        const grip = await page.evaluate(() => testText.grip('se'));
        near(canvas.x + grip.x, corner.x + corner.width / 2);
        near(canvas.y + grip.y, corner.y + corner.height / 2);
        await moveSelection('se', 131, 80);
        const [larger] = await all();
        near(larger.tw * 1.25, narrow.width + 131);
        assert.equal(larger.s, it.s);
        assert.ok((await layout(larger)).h < box.h);
        await el('#bdUndo').click();
        assert.deepEqual((await all())[0], it);
        await el('#bdRedo').click();
        assert.deepEqual((await all())[0], larger);
        await setFont(26);
        const [biggerFont] = await all();
        assert.equal(biggerFont.s,26);
        assert.equal(biggerFont.tw,larger.tw);
        await el('#bdUndo').click();
        assert.deepEqual((await all())[0],larger);

        await tool('text'); await hit(355,161);
        near((await frame()).width, larger.tw*1.25);
        assert.equal(await draft(), text);
        await setFont(22);
        await el('#bdTextSize [data-step="1"]').click();
        await el('#bdColors [data-c]').nth(2).click();
        await key.insertText('!');
        await done();
        const [edited] = await all();
        assert.equal(edited.text,text + '!');
        assert.notEqual(edited.c,larger.c);
        assert.equal(edited.s,23);
        assert.equal(edited.tw,larger.tw);
        await el('#bdUndo').click();
        assert.deepEqual((await all())[0],larger);

        await tool('point'); await hit(925,360);
        const point = (await all()).find(o => o.t === 'point');
        const p = await page.evaluate(it => testText.screen(it),point);
        await tool('text'); await hit(p.x,p.y);
        await key.insertText('Вершина A');
        await moveGrip('w', -42, 0);
        await done();
        const caption = (await all()).find(o => o.dep?.k === 'caption');
        assert.equal(caption.dep.r[0],point.id);
        near(caption.x - point.x, caption.dep.dx);
        await hit(p.x,p.y);
        await moveGrip('w', -27, 0);
        await done();
        const changed = (await all()).find(o => o.id === caption.id);
        near(changed.dep.dx,caption.dep.dx - 27/1.25);
        await tool('select'); await drag(canvas.x+p.x,canvas.y+p.y,55,64);
        const moved = await all();
        near(moved.find(o => o.id === caption.id).x - moved.find(o => o.id === point.id).x, changed.dep.dx);

        const word = 'А'.repeat(60);
        const broken = await layout({ text: word, s: 20, tw: 75 });
        assert.ok(broken.lines.every(l => l.w <= 75));
        assert.equal(broken.lines.flatMap(l => l.segs.map(s => s.v)).join(''),word);
        assert.equal((await layout({ text:word, s:20 })).lines.length,1);
        assert.deepEqual(errors,[]);
        console.log('Board text: wrapping, explicit line breaks, draft and selection handles, font, colour, edit, undo and attachment passed.');
    } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
