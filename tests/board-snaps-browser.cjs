// CHROMIUM_PATH=/usr/bin/chromium node tests/board-snaps-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page = await browser.newPage({viewport:{width:1180,height:840}});
        const errors = [];
        page.on('pageerror',e=>{ if (e.message !== 'firebase is not defined') errors.push(e.message); });
        await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
        // Фиксируем вид и две сцены. Все действия ниже идут через обработчики доски.
        const hook = `window.snapTest = {
            seed(mode) {
                setTool(mode); view = {x:0,y:0,k:1}; bg = 'cells'; sel = [];
                items = mode === 'select' ? [
                    {id:'a',t:'rect',x1:390,x2:530,y1:130,y2:190,w:4,c:'contrast'},
                    {id:'b',t:'rect',x1:330,x2:410,y1:380,y2:440,w:4,c:'contrast'}
                ] : [{id:'s',t:'line',x1:220,x2:500,y1:210,y2:210,w:3,c:'contrast'}];
                render();
            },
            bcfg, setTool,
            state() {return {hint:snapHint, guides:drag?.guides, item:items.at(-1), cur};},
            // Отслеживаем только масштаб самого индикатора, а не содержимого сцены.
            scale() {
                const scales=[]; snapCue=null;
                ctx.scale=(x,y)=>scales.push(x);
                try {drawSnapHint();} finally {delete ctx.scale;}
                return scales.at(-1);
            }
        };`;
        await page.route('**/*',route=>{
            const u=new URL(route.request().url());
            if (u.host!=='mathframe.test') return route.abort();
            const file=path.join(__dirname,'..',u.pathname);
            if (!fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.fulfill({status:404});
            if (u.pathname!=='/assets/js/board.js') return route.fulfill({path:file});
            const body=fs.readFileSync(file,'utf8').replace('    const sharedId = (params.get',hook+'    const sharedId = (params.get');
            return route.fulfill({contentType:'application/javascript',body});
        });
        await page.goto('https://mathframe.test/pages/board.html');
        await page.locator('#bdTools .on').waitFor();
        await page.evaluate(()=>document.fonts.ready);
        await page.locator('#bdCanvas').hover({position:{x:180,y:140}});
        const box=await page.locator('#bdCanvas').boundingBox();
        const state=()=>page.evaluate(()=>snapTest.state());
        const move=(x,y)=>page.mouse.move(box.x+x,box.y+y);
        const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
        const pixels=(x,y,w,h)=>page.evaluate(([x,y,w,h])=>{
            const data=bdCanvas.getContext('2d').getImageData(x,y,w,h).data;
            let n=0;
            for(let i=0;i<data.length;i+=4) if (Math.max(data[i],data[i+1],data[i+2])-Math.min(data[i],data[i+1],data[i+2])>38) n++;
            return n;
        },[x,y,w,h]);
        await page.evaluate(()=>snapTest.seed('line'));
        await frame();
        const targets=[['v',223,212,220,210],['m',364,211,360,210],['o',299,213,299,210],['g',327,227,325,225]];
        for (const [kind,x,y,sx,sy] of targets) {
            await move(x,y); await frame();
            const {hint}=await state();
            assert.deepEqual([hint.kind,hint.x,hint.y,hint.hover],[kind,sx,sy,true]);
            assert.ok(await pixels(sx-13,sy-13,26,26)>14,kind);
        }
        await move(681,312); await frame();
        assert.equal((await state()).hint,null);
        assert.equal(await pixels(312,212,26,26),0,'no trail');
        await move(223,212);
        assert.ok(await page.evaluate(()=>snapTest.scale())>1);
        for (const mode of ['mf-no-motion','mf-perf']) {
            assert.equal(await page.evaluate(mode=>{
                document.documentElement.classList.add(mode);
                const scale=snapTest.scale();
                document.documentElement.classList.remove(mode);
                return scale;
            },mode),1);
        }
        await page.emulateMedia({reducedMotion:'reduce'});
        assert.equal(await page.evaluate(()=>snapTest.scale()),1);
        await page.keyboard.down('Alt'); await move(224,211);
        assert.equal((await state()).hint,null);
        await page.keyboard.up('Alt');
        await move(223,212); await page.mouse.down(); await move(364,211);
        const {cur}=await state();
        assert.deepEqual([cur.x1,cur.y1,cur.x2,cur.y2],[220,210,360,210]);
        await page.keyboard.down('Shift'); await move(363,212);
        assert.equal((await state()).hint,null);
        await page.keyboard.up('Shift'); await move(364,211); await page.mouse.up();
        assert.equal((await state()).item.x2,360);
        await page.evaluate(()=>{snapTest.setTool('point'); snapTest.bcfg.sV=false;});
        await move(224,212);
        assert.equal((await state()).hint.kind,'o');
        await page.evaluate(()=>snapTest.bcfg.snap=false); await move(226,211);
        assert.equal((await state()).hint,null);
        await page.evaluate(()=>{snapTest.bcfg.snap=true; snapTest.setTool('pen');});
        await move(326,226); assert.equal((await state()).hint,null);
        await page.evaluate(()=>{snapTest.seed('select'); snapTest.bcfg.sG=false;});
        await frame();
        await move(370,410); await page.mouse.down(); await move(463,410); await frame();
        const {guides,item}=await state();
        assert.deepEqual(guides,[{x:460,from:128,to:442}]);
        assert.equal((item.x1+item.x2)/2,460);
        assert.ok(await pixels(457,220,6,100)>25);
        assert.equal(await pixels(457,0,6,95),0,'guide ends near reference');
        await page.keyboard.down('Shift'); await move(462,411);
        assert.deepEqual((await state()).guides,[]);
        await page.keyboard.up('Shift'); await page.keyboard.down('Alt'); await move(464,410);
        assert.deepEqual((await state()).guides,[]);
        await page.mouse.up(); await page.keyboard.up('Alt');
        assert.deepEqual(errors,[]);
        console.log('Board snaps passed: four targets, previews, geometry, bounded guides, modifiers and motion settings.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
