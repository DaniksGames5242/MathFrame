// Run node desktop/scripts/copy-site.js first. Loopback only, no live Firebase.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const http = require('node:http');
const path = require('node:path');
const { createRequire } = require('node:module');
const { pathToFileURL } = require('node:url');
const at = createRequire(process.env.MFA_BROWSER_PACKAGE_JSON || __filename);
const load = async (x) => (await import(pathToFileURL(at.resolve(x)).href)).default;
const root = path.resolve(__dirname, '../..');
const packed = path.join(root, 'desktop/app');
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html',
    '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const dims = [[300,620],[320,680],[360,760],[390,844],[430,932],[700,360],[360,325],[1280,800]]
    .filter(([width]) => !process.env.MFA_BOARD_WIDTH || width === Number(process.env.MFA_BOARD_WIDTH));

(async () => {
    const srv = http.createServer(async (req, res) => {
        const url = new URL(req.url, 'http://localhost');
        const app = !url.pathname.startsWith('/web/');
        const base = app ? packed : root;
        const suffix = app ? url.pathname : url.pathname.slice(4);
        const file = path.resolve(base, '.' + (suffix === '/board/' ? (app ? '/board/index.html' : '/pages/board.html') : suffix));
        if (!file.startsWith(base + path.sep)) { res.writeHead(404); return res.end(); }
        try {
            let body = await fs.readFile(file);
            if (!app && suffix === '/board/') body = String(body).replace(/(href|src)="\/assets\//g, '$1="/web/assets/').replace(/<script[^>]+src="https:[^"]+"[^>]*><\/script>/g, '');
            res.writeHead(200, { 'content-type': mime[path.extname(file)] || 'application/octet-stream' }); res.end(body);
        } catch (_) { res.writeHead(404); res.end(); }
    });
    await new Promise(ok => srv.listen(0, '127.0.0.1', ok));
    const origin = 'http://127.0.0.1:' + srv.address().port;
    const puppeteer = await load('puppeteer-core');
    const chromium = process.env.PUPPETEER_EXECUTABLE_PATH ? null : await load('@sparticuz/chromium');
    const browser = await puppeteer.launch({ args: chromium ? chromium.args : ['--no-sandbox'], headless: 'shell',
        executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || await chromium.executablePath() });
    try {
        for (const app of (process.env.MFA_BOARD_MODE === 'web' ? [false] : process.env.MFA_BOARD_MODE === 'packaged' ? [true] : [true, false])) for (const [width, height] of dims) {
            const context = await browser.createBrowserContext();
            const page = await context.newPage();
            const errs = [];
            page.on('pageerror', (e) => errs.push(e.message));
            await page.setRequestInterception(true);
            page.on('request', r => r.url().startsWith(origin + '/') || r.url().startsWith('data:') ? r.continue() : r.abort());
            const compact = width < 1000;
            await page.setViewport({ width, height, hasTouch: compact, isMobile: compact });
            await page.emulateMediaFeatures([{name:'prefers-reduced-motion', value:'reduce'}]);
            if (app && compact) await page.evaluateOnNewDocument(() => { window.MFAndroid = {save() {}}; });
            await page.goto(origin + (app ? '/board/' : '/web/board/'), { waitUntil:'domcontentloaded' });
            await page.waitForSelector('#bdShapesBtn', {timeout:7000});
            if (!app) {
                await page.waitForSelector('.bd-consent-slot #mf-consent', {timeout:3000});
                assert.equal(await page.$eval('#mf-consent', el => getComputedStyle(el).position), 'static');
            }
            assert.equal(await page.$eval('#board', e => e.hasAttribute('data-compact')), compact);
            const interact = async (sel) => {
                const target = await page.waitForSelector(sel, { visible:true, timeout:3000 });
                if (compact) await target.tap(); else await target.click();
            };
            const sheet = async id => page.waitForSelector(id + ':not([hidden])', { visible:true, timeout:3000 });
            const noClip = await page.evaluate((compact) => {
                const box = document.querySelector('#board').getBoundingClientRect();
                const bars = [...document.querySelectorAll('#bdBar,#bdDock,#bdPages')];
                const clipped = [];
                for (const bar of bars) for (const a of bar.querySelectorAll('button')) {
                    if (!a.getClientRects().length || (!compact && bar.id === 'bdDock')) continue;
                    const r = a.getBoundingClientRect();
                    if (r.left < box.left - 1 || r.right > box.right + 1 ||
                        r.top < box.top - 1 || r.bottom > Math.min(box.bottom, innerHeight) + 1 || (compact && (r.width < 43 || r.height < 43))) clipped.push(a.id || a.dataset.tool);
                }
                const [d,p] = bars.slice(1).map(x => x.getBoundingClientRect());
                return { clipped, overlap: d.left < p.right && d.right > p.left && d.top < p.bottom && d.bottom > p.top,
                    scroll: bars.some(x => x.scrollWidth > x.clientWidth+1) };
            }, compact);
            assert.deepEqual(noClip.clipped, [], JSON.stringify({app,width,height,noClip}));
            assert.equal(noClip.overlap, false);
            assert.equal(noClip.scroll, false);
            await interact('#bdPageAdd');
            if ((await page.$eval('#bdPageLbl', e => e.textContent)) !== '2 / 2')
                throw new Error('Новый лист не открылся: ' + (await page.$eval('#bdPageLbl', e => e.textContent)));
            await interact('#bdPagePrev');
            assert.equal(await page.$eval('#bdPageLbl', e => e.textContent), '1 / 2');
            await interact('#bdPageNext');
            assert.equal(await page.$eval('#bdPageLbl', e => e.textContent), '2 / 2');
            await interact('#bdShapesBtn'); await sheet('#bdShapeMenu'); await page.keyboard.press('Escape');
            if (app && width === 390) {
                await interact('[data-tool=pen]');
                const rect = await page.$eval('#bdCanvas', el => ({ x: el.getBoundingClientRect().left, y: el.getBoundingClientRect().top }));
                const cdp = await page.createCDPSession();
                const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints:points});
                const a = {x:rect.x + 102, y:rect.y + 118}, b = {x:a.x + 40, y:a.y + 25};
                await touch('touchStart', [a]); await touch('touchMove', [b]); await touch('touchEnd', []);
                await page.waitForFunction(() => !document.querySelector('#bdUndo').disabled);
                await interact('#bdUndo'); assert.equal(await page.$eval('#bdRedo', e => e.disabled), false);
                await interact('#bdRedo'); assert.equal(await page.$eval('#bdUndo', e => e.disabled), false);
                if (process.env.MFA_BOARD_SCREENSHOT) await page.screenshot({path:process.env.MFA_BOARD_SCREENSHOT});
            }
            if (compact) {
                await page.focus('#bdActionToggle'); await page.keyboard.press('Space'); await sheet('#bdActionTray');
                await page.keyboard.press('Escape');
                assert.equal(await page.$eval('#bdActionToggle', e => [e.getAttribute('aria-expanded'), document.activeElement === e].join()), 'false,true');
                await interact('#bdActionToggle'); await interact('#bdZoomIn');
                assert.notEqual(await page.$eval('#bdZoom', e => e.textContent), '100%');
                await interact('#bdCfg'); await sheet('#bdCfgMenu'); await page.keyboard.press('Escape');
                await interact('#bdActionToggle'); await interact('#bdMore'); await sheet('#bdMoreMenu');
                assert.ok(await page.$eval('#bdPdf', e => e.getClientRects().length));
                await page.keyboard.press('Escape');
                await interact('#bdActionToggle'); await interact('#bdSearchBtn');
                await page.waitForSelector('#bdSearchIn', { visible:true, timeout:3000 });
                await page.keyboard.press('Escape');
                await interact('#bdStyleToggle'); await sheet('#bdStyleTray');
                await interact('[data-c="#e5484d"]');
                assert.equal(await page.$eval('[data-c="#e5484d"]', e => e.getAttribute('aria-pressed')), 'true');
                await interact('[data-s="8"]');
                assert.equal(await page.$eval('#bdSizeV', e => e.textContent), '8');
                await interact('#bdLsBtn'); await sheet('#bdLsMenu'); await interact('[data-ls="dash"]'); await page.keyboard.press('Escape');
                await interact('#bdToolToggle'); await interact('[data-tool="point"]');
                assert.equal(await page.$eval('#bdToolToggle', e => e.getAttribute('aria-expanded')), 'false');
                await interact('#bdToolToggle'); await interact('#bdInstr'); await sheet('#bdInstrMenu');
                await interact('[data-inst="ruler"]'); await page.keyboard.press('Escape');
                await interact('#bdToolToggle'); await interact('#bdFig'); await sheet('#bdPresetMenu'); await page.keyboard.press('Escape');
                await interact('#bdToolToggle'); await interact('#bdGraph'); await page.waitForSelector('#bdMathDlg:not([hidden])', {timeout:3000});
                await page.keyboard.press('Escape');
                if (app && height > 500 && width === 390) {
                    await interact('#bdActionToggle');
                    assert.equal(await page.evaluate(() => window.mfDismissBoardTray()), true);
                    assert.equal(await page.$eval('#bdActionToggle', e => document.activeElement === e), true);
                    await interact('#bdActionToggle'); await interact('#bdProfile');
                    await page.waitForSelector('.dc-modal.dc-open', {timeout:3000});
                    await page.keyboard.press('Escape');
                    assert.equal(await page.$eval('#bdProfile', e => e === document.activeElement), true);
                    await page.keyboard.press('Escape');
                    // The Share button must really accept a tap at the viewport edge.
                    // Read-only fixture: signed-out Firebase means Share opens login, not a real write.
                    await page.evaluate(() => {
                        window.firebase = {apps:[{}], firestore: () => ({}),
                            auth: () => ({onAuthStateChanged(cb) { queueMicrotask(() => cb(null)); return () => {}; }})};
                        window.ensureFirestore = async () => {};
                    });
                    await interact('#bdShare');
                    await page.waitForSelector('.dc-modal.dc-open', {timeout:3000});
                    await page.keyboard.press('Escape');
                    await interact('#bdActionToggle');
                    const [file] = await Promise.all([page.waitForFileChooser({timeout:3000}), interact('#bdImg')]);
                    await file.cancel();
                    await interact('#bdActionToggle'); await interact('#bdFull');
                    assert.equal(await page.$eval('#board', e => e.classList.contains('full')), true);
                    await interact('#bdActionToggle'); await interact('#bdFull');
                    for (const tool of ['marker', 'line', 'arrow', 'text', 'laser', 'pan']) {
                        await interact('#bdToolToggle'); await interact('[data-tool=' + tool + ']');
                        assert.equal(await page.$eval('[data-tool=' + tool + ']', e => e.getAttribute('aria-pressed')), 'true');
                    }
                    await interact('[data-tool=pen]'); await interact('#bdToolToggle'); await interact('#bdPenBtn');
                    await sheet('#bdPenCfg'); await page.keyboard.press('Escape');
                    await interact('#bdToolToggle'); await interact('#bdHand'); await interact('#bdToolToggle'); await interact('#bdHand');
                    await interact('#bdToolToggle'); await interact('#bdSr'); await interact('#bdSr'); await page.keyboard.press('Escape');
                    await interact('#bdPageLbl'); await sheet('#bdPageMenu'); await page.keyboard.press('Escape');
                    await interact('#bdPresent'); assert.equal(await page.$eval('#board', e => e.classList.contains('present')), true);
                    await interact('#bdPresent'); assert.equal(await page.$eval('#board', e => e.classList.contains('present')), false);
                }
            } else {
                await interact('#bdMore'); await sheet('#bdMoreMenu'); await page.keyboard.press('Escape');
                assert.ok(await page.$eval('#bdColors', e => e.closest('#bdProps') !== null));
                await interact('#bdInstr'); await sheet('#bdInstrMenu'); await page.keyboard.press('Escape');
            }
            assert.deepEqual(errs.filter(x => !/firebase is not defined/.test(x)), []);
            await context.close();
            console.log((app ? 'packaged' : 'web') + ' ' + width + 'x' + height + ': PASS');
        }
    } finally { await browser.close(); srv.close(); }
})().catch(e => { console.error(e); process.exitCode=1; });
