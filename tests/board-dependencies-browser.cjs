// CHROMIUM_PATH=/usr/bin/chromium node tests/board-dependencies-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async()=>{
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page = await browser.newPage({viewport:{width:1120,height:800},reducedMotion:'reduce'});
        page.setDefaultTimeout(7500);
        const errors = [];
        page.on('pageerror', e=>{ if (e.message !== 'firebase is not defined') errors.push(e.message); });
        await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
        await page.route('**/*',route=>{
            const u = new URL(route.request().url());
            if (u.host !== 'mathframe.test') return route.abort();
            const file = path.join(__dirname,'..',u.pathname);
            if (!fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
            if (u.pathname !== '/assets/js/board.js') return route.fulfill({path:file});
            const hook = 'window.geomState=()=>({items,visible:items.filter(inView),consPick,tool,sel});';
            const body = fs.readFileSync(file,'utf8').replace('    const sharedId = (params.get',hook+'    const sharedId = (params.get');
            return route.fulfill({contentType:'application/javascript',body});
        });
        await page.goto('https://mathframe.test/pages/board.html');
        await page.locator('#bdTools .on').waitFor();
        const state = ()=>page.evaluate(()=>geomState());
        const click = s=>page.locator(s).click();
        const key = k=>page.keyboard.press(k);
        const pick = (...p)=>page.mouse.click(...p);
        const shape = async (target,tab=1)=>{
            await click('#bdShapesBtn');
            await click('[aria-controls="bdGroup'+tab+'"]');
            await click(target);
        };
        const drag = async (x,y,a,b)=>{
            await page.mouse.move(x,y); await page.mouse.down();
            await page.mouse.move(a,b,{steps:4}); await page.mouse.up();
        };
        await shape('[data-sid=prect]',0);
        await drag(210,250,610,500);
        await pick(900,600); await pick(390,375);
        await drag(625,515,665,555);
        const rectangle = (await state()).visible.find(it=>it.t==='poly').p;
        assert.ok(rectangle[2]===rectangle[4] && rectangle[3]===rectangle[1]);
        assert.ok(rectangle[2]-rectangle[0]>435 && rectangle[1]-rectangle[7]>285,'угловая ручка масштабирует весь многоугольник');
        await key('Control+z');
        await click('#bdPageAdd');
        await shape('[data-tool2=mark]');
        await pick(350,250);
        assert.equal((await state()).items.find(i=>i.t==='poly').mk,undefined,'не меняем другой лист');

        await key('l'); await drag(210,250,610,250); await drag(210,500,610,500);
        await drag(310,200,310,550);
        await shape('[data-cons=int]');
        await pick(355,250); await pick(355,500);
        assert.equal((await state()).visible.length,3,'параллельные прямые не дают точки');
        await pick(310,345);
        assert.equal((await state()).visible.at(-1).dep.k,'int');
        await click('#bdPageAdd');
        await shape('[data-cons=c3]');
        await pick(310,250); await pick(660,250); await pick(810,250);
        const invalid = await state();
        assert.equal(invalid.visible.length,3);
        assert.ok(invalid.visible.every(it=>it.t==='point'&&!it.dep));
        await pick(610,550);
        assert.ok((await state()).visible.some(it=>it.dep?.k==='c3' && it.t==='circle'));
        await click('#bdPageAdd');
        await shape('[data-cons=mid]'); await pick(310,250);
        await key('Backspace'); assert.deepEqual((await state()).consPick,[]);
        await pick(310,250); await key('Escape');
        assert.equal((await state()).tool,'select');
        await shape('[data-cons=mid]'); await pick(310,250); await pick(660,250);
        await key('Control+a'); await key('Control+d');
        const copies = await state();
        const midpoints = copies.visible.filter(it=>it.dep?.k==='mid');
        assert.equal(midpoints.length,2);
        const copy = midpoints.find(it=>copies.sel.includes(it.id));
        assert.ok(copy.dep.r.every(id=>copies.sel.includes(id)),'копия ссылается только на свои опоры');
        await pick(960,660); await drag(310,250,310,525);
        const moved = (await state()).visible;
        assert.deepEqual(moved.find(it=>it.id===copy.id),copy);
        await click('#bdPageAdd');
        await shape('[data-sid=ptri]',0);
        await pick(410,225); await pick(260,550); await pick(760,550);
        await shape('[data-sid=inscr]');
        await pick(260,550); await pick(410,225); await pick(760,550);
        const before = (await state()).visible;
        assert.equal(before.filter(it=>it.t==='poly').length,1,'без дублирования треугольника');
        await pick(910,638); await drag(410,225,635,300);
        const after = (await state()).visible;
        const circle = after.find(it=>it.t==='circle');
        assert.notEqual(circle.x1,before.find(it=>it.t==='circle').x1);
        assert.ok(after.some(it=>it.t==='point' && it.x===circle.x1 && it.y===circle.y1));
        const p = after.find(it=>it.t==='poly').p;
        for (let i=0;i<6;i+=2) {
            const j=(i+2)%6, dx=p[j]-p[i], dy=p[j+1]-p[i+1];
            const distance=Math.abs(dx*(circle.y1-p[i+1])-dy*(circle.x1-p[i]))/Math.hypot(dx,dy);
            assert.ok(Math.abs(distance-(circle.x2-circle.x1))<.02,'касание каждой стороны');
        }
        await key('Control+z');
        assert.deepEqual((await state()).visible.find(it=>it.t==='circle'),before.find(it=>it.t==='circle'));
        assert.deepEqual(errors,[]);
        console.log('Board constructions passed: pages, parallel lines, collinear points, retry, keyboard and copies.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
