// CHROMIUM_PATH=/usr/bin/chromium node tests/board-section-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const hook = `
    window.testCut = {
        create() {
            view = { x:-W/2, y:-H/2, k:1 };
            const size = Math.min(300,W*.62,H*.48);
            const it = {...makeSolid('cube', -size/2, -size/2, size, size, {w:2,c:'contrast'}),
                id:'cube', z:1, rot:.19};
            commit({add:[it]}); selectMade([it]);
        },
        clear() { sel = []; render(); },
        vertices() {
            const it = byId('cube'), {P} = solidProj(it), f = frameOf(it);
            return P.map(([x,y]) => {
                const q = rotPt(it.cx+x,it.cy-y,f.cx,f.cy,it.rot);
                const r = stage.getBoundingClientRect(), p = toScreen(q.x,q.y);
                return [r.left+p.x*uiZ, r.top+p.y*uiZ];
            });
        },
        state() {
            const it = byId('cube');
            return { points:sectionDraft?.points, anchors:it.section3, plane:it.plane3,
                segments:solidProj(it).section.length, loops:solidProj(it).loops.length };
        }
    };
`;
(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined});
    try {
        for (const touch of [false,true]) {
            const page = await browser.newPage({
                viewport: touch ? {width:390,height:844} : {width:1120,height:840},
                hasTouch:touch, isMobile:touch, deviceScaleFactor:touch ? 2 : 1,
            });
            page.setDefaultTimeout(5000);
            const errors = [];
            page.on('pageerror', e => errors.push(e.message));
            await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
            await page.route('**/*', route => {
                const u = new URL(route.request().url());
                if (u.host !== 'mathframe.test') return route.abort();
                const file = path.join(__dirname, '..', u.pathname);
                if (u.pathname === '/assets/js/board.js') {
                    const body = fs.readFileSync(file, 'utf8').replace('    const sharedId = (params.get',hook+'    const sharedId = (params.get');
                    return route.fulfill({ contentType:'application/javascript', body });
                }
                return fs.statSync(file,{throwIfNoEntry:false})?.isFile() ? route.fulfill({path:file}) : route.abort();
            });
            await page.goto('https://mathframe.test/pages/board.html');
            await page.waitForFunction(()=>window.testCut && document.querySelector('#bdCanvas').width > 320);
            await page.evaluate(()=>window.testCut.create());
            const get = () => page.evaluate(()=>window.testCut.state());
            const pt = (a,b,t=.5) => vertices[a].map((x,i)=>x+t*(vertices[b][i]-x));
            const click = p => touch ? page.touchscreen.tap(...p) : page.mouse.click(...p);
            const bar = page.locator('#bdSectionBar');
            const button = page.locator('#bdSection');
            const apply = page.locator('#bdSectionApply');
            await button.click();
            await bar.waitFor();
            const vertices = await page.evaluate(()=>window.testCut.vertices());
            await click(vertices[0]);
            await click(vertices[1]);
            await click(pt(0,1));
            assert.equal((await get()).points.length,2);
            assert.match(await page.locator('#bdSectionStatus').textContent(),/прямой/);
            assert.equal(await apply.isEnabled(),false);
            await page.locator('#bdSectionBack').click();
            assert.equal((await get()).points.length,1);
            await page.keyboard.press('Control+y');
            assert.equal((await get()).points.length,2);
            await click(pt(6,7));
            assert.equal(await apply.isEnabled(),true);
            assert.equal((await get()).plane,undefined);
            await apply.click();
            const saved = await get();
            assert.equal(saved.anchors[2].t,.5);
            assert.equal(saved.loops,1);
            assert.equal(saved.segments,4);
            await page.keyboard.press('Control+z');
            assert.equal((await get()).plane,undefined);
            await page.keyboard.press('Control+y');
            assert.deepEqual((await get()).plane,saved.plane);
            await button.click();
            await click(vertices[0]);
            assert.equal((await get()).points.length,2);
            await page.keyboard.press('Escape');
            assert.deepEqual((await get()).plane,saved.plane);
            await button.click();
            if (!touch) {
                await page.mouse.move(...pt(6,7));
                await page.mouse.down();
                await page.mouse.move(...pt(5,6,.35),{steps:5});
                await page.mouse.up();
                await apply.click();
                assert.notDeepEqual((await get()).plane,saved.plane);
                await button.click();
            }
            await page.locator('#bdSectionDelete').click();
            assert.equal((await get()).plane,undefined);
            if (!touch) {
                await page.evaluate(()=>window.testCut.clear());
                await page.locator('#bdShapesBtn').click();
                await page.locator('[aria-controls=bdGroup2]').click();
                await page.locator('#bdSectionBtn').click();
                await bar.waitFor();
                await click(vertices[0]);
                for (let k=0;k<3;k++) {
                    await page.keyboard.press('ArrowRight');
                    await page.keyboard.press('Enter');
                }
                assert.equal((await get()).points.length,3);
                await page.keyboard.press('Enter');
                assert.equal((await get()).loops,1);
            }
            assert.deepEqual(errors.filter(x=>x!=='firebase is not defined'),[]);
            console.log('Interactive 3D sections passed', touch?'touch':'mouse and keyboard');
            await page.close();
        }
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
