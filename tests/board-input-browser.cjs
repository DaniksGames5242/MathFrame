// CHROMIUM_PATH=/usr/bin/chromium node tests/board-input-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
    try {
        const page = await browser.newPage({viewport: {width: 1310, height: 1000}});
        const errors = [];
        page.on('pageerror', e => errors.push(e.message));
        await page.route('**/*', route => {
            const url = new URL(route.request().url());
            if (url.host !== 'mathframe.test') return route.abort();
            const file = path.join(__dirname, '..', url.pathname);
            if (!fs.statSync(file, { throwIfNoEntry:false })?.isFile()) return route.fulfill({ status:404 });
            if (url.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
            const body = fs.readFileSync(file, 'utf8').replace('    const sharedId = (params.get', `
                window.testBoard = {
                    ready: () => W > 100 && !previewPending,
                    setup() { bcfg.ui = '1.5'; applyUiZ(); view = { x: -180, y: -120, k: 1.25 }; bg = 'none'; render(); },
                    grid() { bg = 'grid'; render(); },
                    all: () => items,
                    screen: (x,y) => {const a = toScreen(x,y); return [a.x*uiZ,a.y*uiZ];},
                    pixel: (x,y) => Array.from(ctx.getImageData(x,y,1,1).data),
                    draft: () => cur, plotViewport,
                    fn(e) { M.fns[0].f.setExpr(e); plotPreview(); }
                };
                const sharedId = (params.get`);
            return route.fulfill({contentType:'application/javascript', body});
        });
        await page.addInitScript(() => localStorage.setItem('theme','light'));
        await page.goto('http://mathframe.test/pages/board.html');
        await page.waitForFunction(() => window.testBoard?.ready());
        await page.evaluate(() => testBoard.setup());
        const frame = () => page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
        await frame();
        const r = await page.locator('#bdCanvas').boundingBox();
        const mouse = page.mouse;
        const tool = id => page.locator('[data-tool="'+id+'"]').click();
        const all = () => page.evaluate(() => testBoard.all());
        const click = (x,y) => mouse.click(r.x+x,r.y+y);
        const move = (x,y) => mouse.move(r.x+x,r.y+y);
        await tool('text');
        await click(630,210);
        const editor = page.locator('.bd-text');
        await editor.waitFor();
        await page.keyboard.insertText('Текст');
        const rect = await editor.boundingBox();
        assert.ok(Math.abs(rect.x-r.x-630)<2 && Math.abs(rect.y-r.y-210)<2, JSON.stringify({rect,r}));
        assert.equal(await page.locator('.bd-text-grip').count(), 8);
        const grip = await page.locator('.bd-text-grip[data-handle="se"]').boundingBox();
        await mouse.move(grip.x+7,grip.y+7); await mouse.down();
        await mouse.move(grip.x+75,grip.y+42,{steps:4}); await mouse.up();
        const larger = await editor.boundingBox();
        assert.ok(larger.width > 1.4*rect.width);
        assert.equal(larger.height, rect.height);
        await page.keyboard.press('Control+Enter');
        assert.equal((await all())[0].text, 'Текст');
        assert.ok(Math.abs((await all())[0].s*1.25*1.5*1.25-larger.height)<2);

        await tool('point'); await click(350,235);
        const point = (await all()).find(it => it.t === 'point');
        assert.ok(!point.label);
        const [px,py] = await page.evaluate(p=>testBoard.screen(p.x,p.y),point);
        await tool('text'); await click(px,py);
        await page.keyboard.insertText('A'); await page.keyboard.press('Control+Enter');
        const caption = (await all()).find(it => it.dep?.k==='caption');
        assert.deepEqual(caption.dep.r,[point.id]);
        await tool('select'); await move(px,py); await mouse.down(); await move(px+115,py+58); await mouse.up();
        const moved = await all();
        const p = moved.find(it=>it.id===point.id), a = moved.find(it=>it.id===caption.id);
        assert.ok(p.x>point.x+40 && Math.abs(a.x-p.x-caption.dep.dx)<.02 && Math.abs(a.y-p.y-caption.dep.dy)<.02);
        await page.locator('#bdUndo').click();
        assert.deepEqual((await all()).find(it=>it.id===caption.id),caption);

        await page.keyboard.press('Control+a');
        await page.keyboard.press('Control+d');
        const copies = (await all()).slice(3);
        assert.equal(copies.length,3);
        assert.deepEqual(copies.find(it=>it.dep)?.dep.r,[copies.find(it=>it.t==='point').id]);
        await page.keyboard.press('Control+z');
        assert.equal((await all()).length,3);
        await tool('pen');
        const stroke = async (x,y,x1,y1) => {
            await move(x,y); await mouse.down();
            await mouse.move(r.x+x1,r.y+y1,{steps:8}); await frame();
        };
        const cross = () => page.evaluate(() => testBoard.pixel(500,350));
        await stroke(350,350,650,350); await mouse.up(); await frame();
        assert.ok((await cross())[0]<20);
        await stroke(500,280,500,425);
        assert.ok((await cross())[0]<20,'Contrast changed during pointermove');
        await mouse.up(); await frame();
        assert.ok((await cross())[0]<20);

        // A non-contrast object (even one away from the intersection) used
        // to make the earlier strokes part of the sampled background.
        for (const light of [false, true]) {
            await page.evaluate(light => document.documentElement.classList.toggle('light', light), light);
            await frame();
            const checkInk = async (x,y) => {
                const px = await page.evaluate(([x,y])=>testBoard.pixel(x,y),[x,y]);
                assert.ok(light ? px[0] < 20 : px[0] > 235, JSON.stringify({light,x,y,px}));
            };
            await page.locator('[data-c="#e5484d"]').click();
            await stroke(700,300,780,300); await mouse.up(); await frame();
            await page.locator('[data-c="contrast"]').click();
            await stroke(460,265,460,455);
            await checkInk(460,350);
            await mouse.move(r.x+390,r.y+430,{steps:5});
            await mouse.move(r.x+545,r.y+404,{steps:10}); await frame();
            await checkInk(460,350);
            await checkInk(460,415);
            await mouse.up(); await frame();
            await checkInk(460,350);
        }

        const cdp = await page.context().newCDPSession(page);
        const pen = (type,x,y) => cdp.send('Input.dispatchMouseEvent',{ type, pointerType:'pen', x:r.x+x,y:r.y+y,
            button:'left', buttons:type==='mouseReleased'?0:1, force:.75, clickCount:1 });
        await pen('mousePressed',750,350); await pen('mouseMoved',755,350);
        await pen('mouseMoved',755,355); await pen('mouseReleased',770,365);
        const ink = (await all()).at(-1);
        assert.equal(ink.v,3);
        assert.equal(ink.pr[0],.75);
        const coords = await page.evaluate(p => p.flatMap((x,i) => i%2?[]:testBoard.screen(x,p[i+1])),ink.p);
        assert.equal(coords.length,8);
        [750,350,755,350,755,355,770,365].forEach((v,i)=>assert.ok(Math.abs(coords[i]-v)<1,JSON.stringify(coords)));

        await page.evaluate(()=>testBoard.grid());
        await page.locator('#bdGraph').click();
        await page.evaluate(()=>testBoard.fn('x^2'));
        await page.locator('#bdMathOk').click();
        const plot = (await all()).find(it => it.t==='plot');
        assert.ok(plot.fns.length);
        assert.equal(plot.x,50*plot.xr[0]); assert.equal(plot.y,-50*plot.yr[1]);
        assert.equal(plot.w,50*(plot.xr[1]-plot.xr[0])); assert.equal(plot.h,50*(plot.yr[1]-plot.yr[0]));
        const preview = await page.evaluate(p => testBoard.plotViewport({...p,w:430,h:125}),plot);
        assert.ok(Math.abs(preview.w/(plot.xr[1]-plot.xr[0])-preview.h/(plot.yr[1]-plot.yr[0]))<.001);
        assert.deepEqual(errors.filter(e=>e!=='firebase is not defined'),[]);
        console.log('Board: paragraph resizing and attachment, live contrast, stylus input and graph proportions passed');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
