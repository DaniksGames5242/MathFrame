// CHROMIUM_PATH=/usr/bin/chromium node tests/board-construction-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport:{ width:1280, height:920 }, reducedMotion:'no-preference' });
        const errors = [];
        page.on('pageerror', err => { if (err.message !== 'firebase is not defined') errors.push(err.message); });
        await page.addInitScript(() => { localStorage.setItem('mf-consent','no'); localStorage.setItem('theme','dark'); });
        await page.route('**/*', route => {
            const url = new URL(route.request().url());
            if (url.host !== 'mathframe.test') return route.abort();
            const file = path.join(__dirname, '..', url.pathname);
            if (!fs.statSync(file, { throwIfNoEntry:false })?.isFile()) return route.fulfill({ status:404 });
            if (url.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
            const body = fs.readFileSync(file, 'utf8').replace('    const sharedId = (params.get', `
                window.construction = {
                    ready: () => W > 100 && !previewPending,
                    setup(id) {
                        items=[]; sel=[]; view={x:0,y:0,k:1}; bcfg.snap=false; bcfg.ms=false;
                        if (id) {
                            if (SHAPES.some(s=>s.id===id)) { shapeId=id; setTool('shape'); }
                            else setTool(id);
                        }
                        render();
                    },
                    geometry: () => items,
                    rotation: id => ({
                        grip:handles().find(h=>h.id===id),
                        center:selOne()?frameOf(selOne()):groupFrame(selItems())
                    }),
                    during: () => ({cue:turnCue,frame:!!lastSelection,cursor:getComputedStyle(canvas).cursor}),
                    hit: (x,y) => hit(items[0],x,y,1,true)
                };
                const sharedId = (params.get`);
            return route.fulfill({contentType:'application/javascript',body});
        });
        await page.goto('http://mathframe.test/pages/board.html');
        await page.waitForFunction(() => window.construction?.ready());
        const setup = id => page.evaluate(id=>construction.setup(id),id);
        const all = () => page.evaluate(()=>construction.geometry());
        const {mouse,keyboard} = page;
        await setup();
        await page.locator('#bdShapesBtn').click();
        await page.locator('[data-sid=phex]').click();
        // Read the stage after the entrance transform has settled.
        await page.locator('#bdCanvas').evaluate(async canvas => {
            const animations = [];
            for (let node=canvas;node;node=node.parentElement) animations.push(...node.getAnimations());
            await Promise.allSettled(animations.filter(a=>a.effect.getTiming().iterations!==Infinity).map(a=>a.finished));
        });
        const rect = await page.locator('#bdCanvas').boundingBox();
        const click = ([x,y]) => mouse.click(rect.x+x,rect.y+y);
        const move = (x,y) => mouse.move(rect.x+x,rect.y+y);
        const near = (a,b) => assert.ok(Math.abs(a-b)<.1, a+' != '+b);
        const points = [[345,279],[550,160],[782,260],[647,353],[739,523],[392,467]];
        const guide = page.locator('#bdBuildGuide');
        await click(points[0]);
        await click(points[1]);
        assert.equal(await guide.locator('b').textContent(),'2 / 6');
        await keyboard.press('Backspace');
        assert.equal(await guide.locator('b').textContent(),'1 / 6');
        await page.locator('#bdBuildBack').click();
        assert.equal(await guide.getAttribute('hidden'),'');
        assert.deepEqual(await all(),[]);
        await click(points[0]);
        await keyboard.press('Escape');
        assert.deepEqual(await all(),[]);

        async function rotate(id='rot',cancel=false) {
            const {grip,center:{cx,cy}} = await page.evaluate(id=>construction.rotation(id),id);
            assert.ok(grip,id);
            await move(grip.x,grip.y); await mouse.down();
            const x=cx-(grip.y-cy), y=cy+(grip.x-cx);
            await move(x,y);
            await page.waitForTimeout(245);
            const state = await page.evaluate(()=>construction.during());
            assert.equal(state.cue?.id,id);
            assert.equal(state.cursor,'none');
            near(state.cue.p.x,x); near(state.cue.p.y,y);
            assert.equal(state.frame,false);
            if (cancel) await keyboard.press('Escape');
            await mouse.up();
            await page.waitForTimeout(285);
            const end = await page.evaluate(()=>construction.during());
            assert.equal(end.cue,null);
            assert.equal(end.frame,true);
            assert.notEqual(end.cursor,'none');
        }

        for (const [id,n] of Object.entries({phex:6,ppent:5,ptri:3,pisos:3,prtri:3,prect:4,ppar:4,prhomb:4,ptrap:4,inscr:3})) {
            if (id!=='phex') await setup(id);
            for (const p of points.slice(0,n)) {
                assert.deepEqual(await all(),[],id);
                await click(p);
            }
            const list = await all();
            const poly = list.find(it=>it.t==='poly');
            assert.ok(poly?.cl,id);
            assert.deepEqual(poly.p,points.slice(0,n).flat(),id);
            assert.equal(list.filter(it=>it.t==='point').length,n+(id==='inscr'?1:0));
            if (id==='inscr') assert.ok(list.some(it=>it.t==='circle'));
            if (id==='phex') {
                await rotate();
                const after = await all(), p = after.find(it=>it.t==='poly').p;
                assert.notDeepEqual(p,poly.p);
                assert.deepEqual(after.filter(it=>it.t==='point').flatMap(it=>[it.x,it.y]),p);
                await keyboard.press('Control+z');
                assert.deepEqual((await all()).find(it=>it.t==='poly').p,poly.p);
                await keyboard.press('Control+Shift+z');
                assert.deepEqual((await all()).find(it=>it.t==='poly').p,p);
            }
            await setup(id);
            await move(320,210); await mouse.down();
            await move(496,id==='ppent'||id==='phex'?210:390); await mouse.up();
            assert.equal((await all()).find(it=>it.t==='poly')?.p.length,2*n,id);
        }
        for (const id of ['circle','ellipse','box','pyr','tpyr','prism','cyl','cone','sph','curtain']) {
            await setup(id);
            await click([380,280]); await click([700,384]);
            const [it] = await all();
            assert.equal(it?.kind || it?.t,id);
            if (id==='box') {
                await rotate('r3');
                assert.notEqual((await all())[0].yaw,it.yaw);
            }
            if (id==='curtain') {
                await rotate('rot',true);
                assert.deepEqual((await all())[0],it);
                await rotate();
                const [turned] = await all();
                near(turned.rot,Math.PI/2);
                near(turned.x,it.x); near(turned.y,it.y);
                assert.equal(await page.evaluate(()=>construction.hit(540,210)),true);
                assert.equal(await page.evaluate(()=>construction.hit(410,332)),false);
            }
        }
        assert.deepEqual(errors,[]);
        console.log('Board construction: arbitrary vertices, templates, 3D, rotation, cancel, undo and curtain hit testing passed.');
    } finally { await browser.close(); }
})().catch(err=>{ console.error(err); process.exitCode=1; });
