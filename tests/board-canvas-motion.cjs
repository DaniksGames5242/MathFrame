// CHROMIUM_PATH=/usr/bin/chromium node tests/board-canvas-motion.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
    try {
        const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: 'no-preference' });
        const errors = [];
        await page.addInitScript(() => localStorage.setItem('mf-consent', 'no'));
        page.on('pageerror', e => { if (e.message !== 'firebase is not defined') errors.push(e.message); });
        await page.route('**/*', route => {
            const u = new URL(route.request().url());
            if (u.host !== 'mathframe.test') return route.abort();
            const file = path.join(__dirname, '..', u.pathname);
            if (!fs.statSync(file, { throwIfNoEntry: false })?.isFile()) return route.fulfill({ status: 404 });
            if (u.pathname !== '/assets/js/board.js') return route.fulfill({ path: file });
            const body = fs.readFileSync(file, 'utf8').replace('    const sharedId = (params.get', `
                const fxLog = [], historyKeys = [];
                for (const [id,kind] of [['bdUndo','undo'],['bdRedo','redo']]) {
                    const icon = document.querySelector('#'+id+' svg'), animate = icon.animate.bind(icon);
                    icon.animate = (frames,options) => {
                        if (options.id==='bd-'+kind) historyKeys.push(kind);
                        return animate(frames,options);
                    };
                }
                new MutationObserver(records => records.forEach(r => r.addedNodes.forEach(n => {
                    if (n.dataset?.boardEffect) fxLog.push([n.dataset.boardEffect, n.style.pointerEvents,
                        n.getAnimations()[0]?.effect.getTiming().duration]);
                    if (n.dataset?.boardEffect === 'erase') {
                        const wave = n.getAnimations()[0];
                        wave.pause();
                        wave.currentTime = 113;
                    }
                }))).observe(stage, {childList:true});
                window.motionTest = {
                    ready: () => W > 100 && !previewPending && cacheKey,
                    deselect: () => {
                        sel = []; drawSelection();
                        return !!leavingSelection && handles().length === 0;
                    },
                    status: () => ({ history:historyMotion?.kind, leaving:!!leavingSelection, types:items.map(i=>i.t), hotHandle, selectedKey, fxLog, historyKeys, curPage }),
                    eraserPos: () => { const r = eraserCursor.getBoundingClientRect();
                        return [Math.round(r.left+r.width/2), Math.round(r.top+r.height/2)]; },
                    vertex: () => { const p = handles().find(h=>h.id==='v0'), r = canvas.getBoundingClientRect();
                        return [r.left+p.x*uiZ, r.top+p.y*uiZ]; }
                };
                const sharedId = (params.get`);
            return route.fulfill({ contentType: 'application/javascript', body });
        });
        await page.goto('http://mathframe.test/pages/board.html');
        await page.waitForFunction(() => window.motionTest?.ready());
        await page.locator('#bdCanvas').evaluate(async canvas => {
            const animations=[];
            for (let node=canvas;node;node=node.parentElement) animations.push(...node.getAnimations());
            await Promise.allSettled(animations.filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished));
        });
        const rect = await page.locator('#bdCanvas').boundingBox();
        const x = Math.round(rect.x+rect.width/2), y = Math.round(rect.y+rect.height/2);
        const status = () => page.evaluate(() => motionTest.status());
        const clickTool = id => page.locator('[data-tool=' + id + ']').click();
        let keys = 0;
        const waitForEffect = name => {
            if (name==='undo' || name==='redo') return page.waitForFunction(
                ([k,expected]) => motionTest.status().historyKeys[k] === expected, [keys++,name], {timeout:3000});
            return page.waitForFunction(name => motionTest.status().fxLog.at(-1)?.[0] === name, name, { timeout: 3000 });
        };
        const drag = async (x1, y1, x2, y2) => {
            await page.mouse.move(x1, y1); await page.mouse.down();
            await page.mouse.move(x2, y2, { steps: 4 }); await page.mouse.up();
        };
        await clickTool('line');
        await drag(x-120,y,x+120,y);
        await waitForEffect('reveal');
        await clickTool('select');
        await page.mouse.click(x,y);
        await page.waitForFunction(() => motionTest.status().selectedKey);
        assert.ok(await page.evaluate(() => motionTest.deselect()));
        await page.waitForFunction(() => !motionTest.status().leaving);
        await page.mouse.click(x,y);
        await page.waitForFunction(() => motionTest.status().selectedKey);
        await page.mouse.move(...await page.evaluate(() => motionTest.vertex()));
        assert.equal((await status()).hotHandle, 'v0');
        await page.keyboard.press('Delete');
        await page.waitForFunction(()=>motionTest.status().history==='remove');
        assert.equal(await page.locator('[data-board-effect]').count(),0);
        assert.deepEqual((await status()).types, []);
        await page.keyboard.press('Control+z');
        await waitForEffect('undo');
        assert.deepEqual((await status()).types, ['line']);
        await page.keyboard.press('Control+Shift+z');
        await waitForEffect('redo');
        await page.keyboard.press('Control+z');
        await waitForEffect('undo');
        await clickTool('eraser');
        await page.mouse.move(x-86, y);
        await page.mouse.down();
        assert.deepEqual(await page.evaluate(() => motionTest.eraserPos()), [x-86, y]);
        await page.mouse.up();
        await waitForEffect('erase');
        assert.deepEqual((await status()).types, []);
        // На промежуточном кадре волна уже прошла ближний конец, но не дальний.
        // Не должно быть прямоугольника из скопированного фона вокруг отрезка.
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const samples = await page.locator('[data-board-effect=erase]').evaluate((layer, [x, y]) => {
            const r = layer.getBoundingClientRect(), g = layer.getContext('2d');
            const alpha = (dx, dy) => g.getImageData(Math.round((x+dx-r.x)*layer.width/r.width),
                Math.round((y+dy-r.y)*layer.height/r.height), 1, 1).data[3];
            return [alpha(-86,0), alpha(95,0), alpha(95,15)];
        }, [x,y]);
        assert.ok(samples[0] < 220 && samples[1] > 220 && samples[2] === 0, String(samples));
        await page.keyboard.press('Control+z');
        await waitForEffect('undo');
        assert.equal(await page.locator('[data-board-effect=erase]').count(), 0);
        await page.locator('#bdPixelEraser').click();
        await drag(x,y-20,x,y+20);
        await waitForEffect('pixels');
        assert.deepEqual((await status()).types, ['img']);
        await page.keyboard.press('Control+z');
        await waitForEffect('undo');
        await page.evaluate(() => document.documentElement.classList.add('mf-perf'));
        const beforePerf = (await status()).fxLog;
        await page.locator('#bdPixelEraser').click();
        await page.mouse.click(x,y);
        assert.deepEqual((await status()).types, []);
        await page.keyboard.press('Control+z');
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.deepEqual((await status()).fxLog, beforePerf);
        assert.equal((await status()).historyKeys.length,keys);
        await page.evaluate(() => document.documentElement.classList.remove('mf-perf'));
        await page.locator('#bdPageAdd').click();
        await waitForEffect('page');
        assert.notEqual((await status()).curPage, 'p1');
        await page.locator('#bdPresent').click();
        await waitForEffect('present');
        await page.keyboard.press('ArrowLeft');
        await waitForEffect('page');
        assert.equal((await status()).curPage, 'p1');
        await page.keyboard.press('Escape');
        await waitForEffect('present');
        // Выход из презентации восстанавливает прежний инструмент.
        assert.equal(await page.locator('[data-tool=eraser]').getAttribute('aria-pressed'),'true');
        await page.keyboard.press('p');
        await drag(x, y+80, x+100, y+80);
        assert.equal(await page.locator('[data-board-effect]').count(), 0);
        const log = (await status()).fxLog;
        assert.ok(log.every(([,events,duration]) => events==='none' && duration>0 && duration<=400));
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await clickTool('point');
        await page.mouse.click(x,y+100);
        await page.locator('#bdPageNext').click();
        await page.waitForFunction(() => motionTest.status().curPage !== 'p1');
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        assert.deepEqual((await status()).fxLog, log);
        assert.deepEqual((await status()).types, ['line','pen','point']);
        assert.deepEqual(errors, []);
        console.log('Canvas motion passed: selection, hover, undo/redo, erase, slides, presentation, interruption and reduced motion.');
    } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
