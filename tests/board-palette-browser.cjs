// CHROMIUM_PATH=/usr/bin/chromium node tests/board-palette-browser.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
        for (const mobile of [false,true]) {
            const viewport = mobile ? {width:390,height:800} : {width:1320,height:940};
            const page = await browser.newPage({ viewport, hasTouch:mobile, isMobile:mobile, reducedMotion:'no-preference' });
            const errors=[];
            page.setDefaultTimeout(9000);
            page.on('pageerror',e => { if (e.message !== 'firebase is not defined') errors.push(e.message); });
            await page.addInitScript(mobile => {
                localStorage.setItem('theme',mobile ? 'light' : 'dark');
                localStorage.setItem('mf-consent','no');
            }, mobile);
            await page.route('**/*', route => {
                const url = new URL(route.request().url()), file = path.join(__dirname,'..',url.pathname);
                if (url.host !== 'mathframe.test' || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
                if (url.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
                const body = fs.readFileSync(file,'utf8').replace('    const sharedId = (params.get', `
                    window.paletteTest = {
                        ready: () => W > 100 && !previewPending,
                        state: () => ({ color, size, items, history:undo.length }),
                        scale() { bcfg.ui = '1.25'; applyUiZ(); }
                    };
                    const sharedId = (params.get`);
                return route.fulfill({ contentType:'application/javascript', body });
            });
            await page.goto('https://mathframe.test/pages/board.html');
            await page.waitForFunction(() => window.paletteTest?.ready());
            const el = s => page.locator(s);
            const press = s => mobile ? el(s).tap() : el(s).click();
            const tool = id => press('[data-tool="'+id+'"]');
            const state = () => page.evaluate(() => paletteTest.state());
            const sample = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => {
                const box=bdStrokePreview.getBoundingClientRect(), p=bdStrokePreview.querySelector('path');
                const overlap = e => {
                    const r=e.getBoundingClientRect();
                    return r.width && box.left<r.right && box.right>r.left && box.top<r.bottom && box.bottom>r.top;
                };
                resolve({
                    shown:bdStrokePreview.classList.contains('show'), kind:bdStrokePreview.dataset.kind,
                    w:+p.getAttribute('stroke-width'), cap:p.getAttribute('stroke-linecap'),
                    opacity:+p.getAttribute('stroke-opacity'), color:getComputedStyle(p).stroke,
                    d:p.getAttribute('d'), dash:p.getAttribute('stroke-dasharray'),
                    head:bdStrokePreview.querySelector('polyline').hasAttribute('points'),
                    overlap:[bdLsMenu,bdProps,bdDock].some(overlap),
                    onscreen:box.left>=0 && box.right<=innerWidth && box.top>=0 && box.bottom<=innerHeight
                });
            })));
            const aligned = async () => {
                const ring=el('.bd-color-ring');
                assert.equal(await ring.count(),1);
                const offset=await ring.evaluate(async e => {
                    await Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>{})));
                    const r=e.getBoundingClientRect(), b=e.parentElement.getBoundingClientRect();
                    return Math.hypot((r.left+r.right-b.left-b.right)/2,(r.top+r.bottom-b.top-b.bottom)/2);
                });
                assert.ok(offset<1,'palette ring must centre on its active swatch');
            };
            await tool('marker');
            await press('[data-c="#e5484d"]');
            const marker=await sample();
            assert.ok(marker.shown && marker.onscreen && !marker.overlap,JSON.stringify(marker));
            assert.equal(marker.kind,'marker');
            assert.equal(marker.w,16);
            assert.equal(marker.opacity,.35);
            assert.equal(marker.cap,'butt');
            assert.equal(marker.color,'rgb(229, 72, 77)');
            await aligned();
            assert.equal((await state()).history,0);
            if (!mobile) {
                await page.evaluate(() => paletteTest.scale());
                const movement = await page.evaluate(() => {
                    const buttons=bdColors.querySelectorAll('[data-c]');
                    buttons[5].click(); buttons[3].click();
                    return bdColors.querySelector('.bd-color-ring').getAnimations().map(a=>a.id);
                });
                assert.deepEqual(movement,['bd-color']);
                await aligned();
                assert.equal((await state()).color,'#3e8bff');
                await el('#bdPick').evaluate(p=>{p.value='#9243ef';p.dispatchEvent(new Event('change'));});
                assert.equal(await el('.bd-palette.on .bd-color-ring').count(),1);
                assert.equal(await el('[data-c][aria-pressed=true]').count(),0);
                assert.equal((await sample()).color,'rgb(146, 67, 239)');
                await aligned();
                for (const mode of ['mf-no-motion','mf-perf','reduce']) {
                    await page.emulateMedia({ reducedMotion:mode==='reduce' ? 'reduce' : 'no-preference' });
                    const moving=await page.evaluate(mode=>{
                        document.documentElement.classList.remove('mf-no-motion','mf-perf');
                        if (mode!=='reduce') document.documentElement.classList.add(mode);
                        bdColors.querySelector('[data-c="ink"]').click();
                        return bdColors.querySelector('.bd-color-ring').getAnimations().length;
                    },mode);
                    assert.equal(moving,0);
                    await aligned();
                }
            }
            await tool('line');
            await press('#bdLsBtn');
            await press('[data-ls="dash"]');
            const dash=await sample();
            assert.ok(dash.shown && dash.onscreen && !dash.overlap,JSON.stringify(dash));
            assert.equal(dash.dash,'14 10');
            await el('#bdLsDl').focus();
            await page.keyboard.press('ArrowRight');
            assert.notEqual((await sample()).dash,dash.dash);
            await press('[data-ls="double"]');
            const double=await sample();
            assert.equal((double.d.match(/M/g)||[]).length,2);
            assert.equal(double.dash,'none');
            await press('#bdLsBtn');
            await press('#bdVector');
            await el('#bdSizeR').focus();
            await page.keyboard.press('ArrowRight');
            const arrow=await sample();
            assert.ok(arrow.shown && arrow.head,JSON.stringify(arrow));
            assert.equal((await state()).history,0);
            await page.waitForFunction(()=>!bdStrokePreview.classList.contains('show'));
            assert.deepEqual(errors,[]);
            await page.close();
            console.log('Board palette, ring, marker, line samples and history passed:',mobile?'touch / light':'desktop / dark');
        }
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
