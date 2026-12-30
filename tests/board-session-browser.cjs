// CHROMIUM_PATH=/usr/bin/chromium node tests/board-session-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        for (const mobile of [false, true]) {
            const page = await browser.newPage({
                viewport: mobile ? {width:340,height:780} : {width:1280,height:800},
                colorScheme:mobile ? 'light' : 'dark', hasTouch:mobile, reducedMotion:mobile ? 'reduce' : 'no-preference'
            });
            page.setDefaultTimeout(12000);
            const errors = [];
            page.on('pageerror', e => { if (!e.message.includes('firebase is not defined')) errors.push(e.message); });
            page.on('dialog', d=>d.accept());
            await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
            await page.route('**/*', route => {
                const u = new URL(route.request().url()), file = path.join(__dirname,'..',u.pathname);
                if (u.host !== 'mathframe.test' || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
                if (u.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
                const body = fs.readFileSync(file,'utf8').replace('    welcomeBoard();', `
                    window.snapshot = () => ({
                        curPage, tool, sheets:pages.map(p=>p.id), count:items.filter(inView).length,
                        center:[view.x+W/2/view.k, view.y+H/2/view.k], k:view.k
                    });
                    welcomeBoard();`);
                return route.fulfill({contentType:'application/javascript',body});
            });
            const snapshot = () => page.evaluate(()=>window.snapshot());
            const ready = () => page.waitForFunction(()=>window.snapshot);
            const click = selector => mobile ? page.tap(selector) : page.click(selector);
            const key = value => page.keyboard.press(value);
            const reload = async () => { await page.reload(); await ready(); };
            const canvas = async () => {
                await page.mouse.move(315,370);
                await page.mouse.down();
                await page.mouse.move(445,450,{steps:5});
                await page.mouse.up();
            };
            const welcome = page.locator('#bdWelcome');
            await page.goto('https://mathframe.test/pages/board.html');
            await ready();
            await welcome.waitFor();
            if (mobile) assert.equal(await welcome.evaluate(el=>el.getAnimations({subtree:true}).length),0);
            for (const id of ['bdShapesBtn','bdSearchBtn','bdPageLbl']) {
                await click('#bdWelcomeNext');
                assert.equal(await page.locator('.bd-tour-target').getAttribute('id'),id);
                assert.ok(await welcome.evaluate(el=>{
                    const r=el.getBoundingClientRect();
                    const t=document.querySelector('.bd-tour-target').getBoundingClientRect();
                    return r.x>=0 && r.right<=innerWidth && r.bottom<=innerHeight &&
                        t.left>=0 && t.right<=innerWidth && t.top>=0 && t.bottom<=innerHeight &&
                        (r.right<=t.left || r.left>=t.right || r.bottom<=t.top || r.top>=t.bottom);
                }));
            }
            if (mobile) await click('#bdWelcomeClose');
            else await key('Escape');
            await welcome.waitFor({state:'hidden'});
            assert.equal(await page.locator('.bd-tour-target').count(),0);
            await reload();
            assert.ok(await welcome.isHidden());
            assert.equal((await snapshot()).count,0);
            if (mobile) {
                const before = await snapshot();
                await page.hover('#bdDock');
                await page.mouse.wheel(0,320);
                await page.waitForFunction(()=>bdDock.scrollLeft>20);
                assert.deepEqual(await snapshot(),before);
                await page.close();
                assert.deepEqual(errors,[]);
                continue;
            }
            // The very first stroke must be delivered while the welcome hint disappears.
            await page.evaluate(()=>localStorage.removeItem('mf-board-welcome-v1'));
            await reload();
            await welcome.waitFor();
            await canvas();
            await welcome.waitFor({state:'hidden'});
            const first = await snapshot();
            assert.equal(first.count,1);
            await click('#bdPageAdd');
            await click('[data-tool=marker]');
            await canvas();
            await click('#bdZoomIn');
            await page.waitForFunction(()=>snapshot().k>1);
            await click('#bdFull');
            await page.waitForFunction(()=>board.classList.contains('full'));
            const second = await snapshot();
            assert.equal(second.count,1);
            await click('#bdPresent');
            await key('ArrowLeft');
            assert.equal((await snapshot()).curPage,first.curPage);
            await key('Space');
            assert.equal((await snapshot()).curPage,second.curPage);
            await key('Escape');
            assert.ok(await page.locator('#board.full:not(.present)').count());
            const restored = await snapshot();
            assert.equal(restored.tool,'marker');
            assert.equal(restored.k,second.k);
            const centered = (actual,expected)=>actual.every((v,i)=>Math.abs(v-expected[i])<0.01);
            assert.ok(centered(restored.center,second.center));
            await click('#bdPageLbl');
            await key('Escape');
            assert.ok(await page.locator('#board.full').count(),'Escape should only close the list of pages');
            await page.setViewportSize({width:372,height:730});
            await page.waitForFunction(()=>bdCanvas.width<400);
            assert.ok(centered((await snapshot()).center,second.center));
            await page.setViewportSize({width:1280,height:800});
            await page.waitForFunction(()=>bdCanvas.width>1000);
            await click('#bdFull');
            await reload();
            assert.equal((await snapshot()).curPage,second.curPage);
            await click('#bdMore');
            await click('#bdClear');
            assert.equal((await snapshot()).count,0);
            await click('#bdPagePrev');
            assert.equal((await snapshot()).count,1, 'Clearing the current sheet must leave every other sheet intact');
            await key('Control+z');
            assert.equal((await snapshot()).count,1);
            assert.equal((await snapshot()).curPage,second.curPage);
            await click('#bdPageLbl');
            await click('#bdPageMenu li:first-child [data-act=del]');
            assert.deepEqual((await snapshot()).sheets,[second.curPage]);
            await key('Control+z');
            const recovered = await snapshot();
            assert.equal(recovered.curPage,first.curPage);
            assert.equal(recovered.count,1);
            assert.deepEqual(recovered.sheets,second.sheets);
            await key('Control+y');
            assert.deepEqual((await snapshot()).sheets,[second.curPage]);
            await reload();
            assert.equal((await snapshot()).curPage,second.curPage);
            assert.equal((await snapshot()).count,1);
            await click('#bdPageAdd');
            const blank = await snapshot();
            await click('#bdPageLbl');
            await click('#bdPageMenu li:last-child [data-act=del]');
            await key('Control+z');
            assert.equal((await snapshot()).curPage,blank.curPage);
            assert.equal((await snapshot()).count,0);
            await key('Escape');
            await click('[data-tool=text]');
            await page.mouse.click(375,345);
            await page.keyboard.insertText('Неоконченная запись');
            await reload();
            assert.equal((await snapshot()).curPage,blank.curPage);
            assert.equal((await snapshot()).count,1);
            await key('Control+f');
            await page.fill('#bdSearchIn','Неоконченная');
            await page.locator('#bdSearchRes .bd-sr').waitFor();

            assert.deepEqual(errors,[]);
            await page.close();
        }
        console.log('Board session passed: tour, first stroke, wheel, rotation, presentation, page deletion, restoration and reload.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
