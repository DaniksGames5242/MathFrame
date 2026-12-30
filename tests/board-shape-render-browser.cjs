// CHROMIUM_PATH=/usr/bin/chromium node tests/board-shape-render-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport:{ width:1280, height:920 }, reducedMotion:'reduce' });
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
                window.shapeRender = {
                    ready: () => W > 100 && !previewPending,
                    setup() {
                        view = { x: 0, y: 0, k: 1.5 };
                        bg = 'none'; bcfg.snap = false; bcfg.ms = false; color = 'contrast'; size = 10;
                        shapeId = 'phex'; setTool('shape');
                    },
                    all: () => items,
                    leftRadius(point) {
                        const {x,y} = toScreen(point.x, point.y);
                        const data = cacheCtx.getImageData(Math.round(x)-30, Math.round(y), 30, 1).data;
                        let n = 0;
                        for (let i=0; i<data.length; i+=4) if (data[i] > 170) n++;
                        return n;
                    },
                    // Snapshot raw ink only. Ignore selection handles after pointerup.
                    count(saved) {
                        const data = (saved ? cacheCtx : ctx).getImageData(350,290,360,240).data;
                        let count = 0;
                        for (let i=0; i<data.length; i+=4) if (data[i] > 170) count++;
                        return count;
                    },
                    radii(w) {
                        const cv = document.createElement('canvas');
                        cv.width = cv.height = 96;
                        const g = cv.getContext('2d', { willReadFrequently:true });
                        // Shift the leftmost projection vertex to the same pixel as a manual point.
                        function measure(it, x, y) {
                            g.resetTransform(); g.clearRect(0,0,96,96);
                            g.setTransform(2,0,0,2,48-2*x,48-2*y);
                            drawList(g, [it], '#fff');
                            const data = g.getImageData(0,48,48,1).data;
                            let r = 0;
                            for (let i=3;i<data.length;i+=4) if (data[i] > 160) r++;
                            return r;
                        }
                        const o = {w,c:'contrast'}, solid = makeSolid('box',0,0,280,240,o);
                        const [x,y] = solidProj(solid).P.reduce((a,b) => a[0]<b[0] ? a : b);
                        return [
                            measure({...o,t:'point',x:0,y:0},0,0),
                            measure({...o,t:'circle',x1:0,y1:0,x2:110,y2:0},0,0),
                            measure(solid, solid.cx+x, solid.cy-y)
                        ];
                    },
                    compare() {
                        // Compare the contrast mask with an unclipped drawing of the same geometry.
                        const cv = document.createElement('canvas');
                        cv.width = 750; cv.height = 650;
                        const g = cv.getContext('2d', {willReadFrequently:true});
                        function pixels(list, mask) {
                            g.resetTransform(); g.clearRect(0,0,cv.width,cv.height);
                            g.setTransform(1.75,0,0,1.75,15.25,8.5);
                            if (mask) drawList(g, list, '#fff');
                            else list.forEach(it => drawItem(g,it));
                            return g.getImageData(0,0,cv.width,cv.height).data;
                        }
                        function missing(list, final = list) {
                            const a = pixels(list,true), b = pixels(final,false);
                            let n = 0, total = 0;
                            for (let i=3;i<a.length;i+=4) if (b[i] > 160) { total++; if (a[i] < 30) n++; }
                            return { n, total };
                        }
                        const cases = {};
                        function checkDraft(sid,x1,y1,x2,y2,w) {
                            const draft = { t:'shapeDraft', c:'contrast', sid, w, x1,y1,x2,y2 };
                            const f = draftBox(draft);
                            const made = buildShapeItems(sid,f.x,f.y,f.w,f.h,draft);
                            cases[sid] = missing([draft],made);
                            cases[sid+'Saved'] = missing(made);
                        }
                        checkDraft('ppent',75,55,290,79,4);
                        checkDraft('phex',300,278,272,75,3);
                        checkDraft('prect',68,65,338,260,1);
                        checkDraft('box',85,84,310,264,8);
                        cases.poly = missing([{t:'poly', p:[75,85,160,103], hx:320,hy:225, c:'contrast',w:4}]);
                        cases.angle = missing([{t:'angle', p:[80,95,170,105], hx:335,hy:248, c:'contrast',w:4}]);
                        cases.double = missing([{t:'poly',p:[90,270,300,270,130,80],cl:true,c:'contrast',ls:'double',dl:2,w:9}]);
                        cases.ticks = missing([{t:'line',x1:80,y1:130,x2:310,y2:130,c:'contrast',mk:2,w:3}]);
                        return cases;
                    }
                };
                const sharedId = (params.get`);
            return route.fulfill({contentType:'application/javascript',body});
        });
        await page.goto('http://mathframe.test/pages/board.html');
        await page.waitForFunction(() => window.shapeRender?.ready());
        await page.evaluate(() => shapeRender.setup());
        const masks = await page.evaluate(() => shapeRender.compare());
        for (const [name, result] of Object.entries(masks)) {
            assert.ok(result.total > 100 && result.n === 0, name + ' clipped, masks: ' + JSON.stringify(masks));
        }
        for (const width of [1,4,10,20]) {
            const radii = await page.evaluate(w => shapeRender.radii(w), width);
            assert.ok(radii[0] > 0 && radii.every(r => r === radii[0]), JSON.stringify({width,radii}));
        }
        const rect = await page.locator('#bdCanvas').boundingBox(), mouse = page.mouse;
        const frame = () => page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(() => ok()))));
        const move = (x,y) => mouse.move(rect.x+x, rect.y+y);
        const click = (x,y) => mouse.click(rect.x+x,rect.y+y);
        const tool = id => page.locator('[data-tool="' + id + '"]').click();
        const all = () => page.evaluate(() => shapeRender.all());
        await move(380,165); await mouse.down();
        await move(680,205); await frame();
        const live = await page.evaluate(() => shapeRender.count(false));
        await mouse.up(); await frame();
        const saved = await page.evaluate(() => shapeRender.count(true));
        assert.ok(saved > 1500 && Math.abs(live - saved) < saved * .02, JSON.stringify({live,saved}));
        const vertices = (await all()).filter(it => it.t === 'point');
        assert.equal(vertices.length,6);
        await tool('point'); await click(840,270);
        await tool('line'); await move(840,270); await mouse.down(); await move(1065,270); await mouse.up();
        await frame();
        const manual = (await all()).find(it => it.t === 'point' && !vertices.some(v => v.id === it.id));
        assert.ok(manual && vertices.every(v => v.c === manual.c && v.w === manual.w));
        // The leftmost point and the point at the start of a horizontal line have
        // unobstructed left halves. Measure actual canvas pixels, not just stored widths.
        const west = vertices.reduce((a,b) => a.x < b.x ? a : b);
        const [radius,before] = await page.evaluate(pair => pair.map(p => shapeRender.leftRadius(p)),[manual,west]);
        assert.ok(radius > 8 && Math.abs(radius-before) <= 1, JSON.stringify({radius,before}));
        assert.deepEqual(errors,[]);
        console.log('Board shapes: contrast masks, pointer preview and committed vertices match.');
    } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
