// CHROMIUM_PATH=/usr/bin/chromium node tests/board-solid-editor-browser.cjs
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
        handle(id) {
            const p=handles().find(h=>h.id===id), r=stage.getBoundingClientRect();
            return [r.left+p.x*uiZ, r.top+p.y*uiZ];
        },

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
            return { vertices3:it.vertices3, topology3:it.topology3, yaw:it.yaw, anchors:it.section3 };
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
            page.setDefaultTimeout(12000);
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
            const click = p => touch ? page.touchscreen.tap(...p) : page.mouse.click(...p);
            const editor = page.locator('#bdSolidEditor');
            const mode = name => editor.locator('[data-3d="'+name+'"]');
            const vertices = () => page.evaluate(()=>window.testCut.vertices());
            const handle = id => page.evaluate(id=>window.testCut.handle(id),id);
            const stage = await page.locator('#bdStage').boundingBox();
            const p = [stage.x+stage.width*.57,stage.y+stage.height*.73];
            // Already selected. Clicking the solid must not start a vertex caption.
            await click([stage.x+stage.width/2,stage.y+stage.height/2]);
            assert.equal(await page.locator('.bd-lbl').count(),0);
            await click(await handle('edit'));
            await editor.waitFor();
            await click(p);
            const after = await vertices();
            assert.equal(after.length,9);
            assert.ok(Math.hypot(after[8][0]-p[0],after[8][1]-p[1])<2);
            const slider = editor.locator('input[type=range]');
            await slider.press('End');
            const z = (await get()).vertices3.split(' ').map(Number)[2];
            assert.ok(z!==0);
            if (!touch) {
                const end=[stage.x+stage.width*.67,stage.y+stage.height*.68];
                await page.mouse.move(...(await vertices())[8]);
                await page.mouse.down();
                await page.mouse.move(...end,{steps:4});
                await page.mouse.up();
                const moved = (await vertices())[8];
                assert.ok(Math.hypot(moved[0]-end[0],moved[1]-end[1])<2);
                assert.ok(Math.abs((await get()).vertices3.split(' ').map(Number)[2]-z)<1e-8);
            }
            await mode('segment').click();
            const points=await vertices();
            await click(points[8]);
            await click(points[0]);
            assert.equal((await get()).topology3,'9 1');
            await page.keyboard.press('Control+z');
            assert.equal((await get()).topology3,'');
            await page.keyboard.press('Control+y');
            assert.equal((await get()).topology3,'9 1');
            await mode('section').click();
            for (const i of [8,0,6]) await click(points[i]);
            await page.locator('#bdSectionApply').click();
            await editor.waitFor();
            assert.ok((await get()).anchors.some(q=>q.a===8 && q.b===8));
            await mode('rotate').click();
            await page.keyboard.press('ArrowRight');
            assert.ok(Math.abs((await get()).yaw+.46)<1e-6);
            await mode('done').click();
            await click(await handle('more'));
            await page.locator('[data-sa=edit3]').click();
            await editor.waitFor();
            await mode('section').click();
            await page.locator('#bdSectionDelete').click();
            await editor.waitFor();
            await mode('face').click();
            const final = await vertices();
            for (const i of [8,1,6]) await click(final[i]);
            assert.match((await get()).topology3,/9 2 7/);
            await mode('remove').click();
            await click(final[8]);
            assert.equal((await vertices()).length,8);
            assert.equal((await get()).topology3,'');
            await mode('done').click();
            assert.deepEqual(errors.filter(x=>x!=='firebase is not defined'),[]);
            console.log('Board 3D editor passed', touch?'touch':'mouse and keyboard');
            await page.close();
        }
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
