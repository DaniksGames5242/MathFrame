// CHROMIUM_PATH=/usr/bin/chromium node tests/board-laser-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport:{width:1250,height:840}, reducedMotion:'no-preference' });
        page.setDefaultTimeout(5000);
        const errors = [];
        await page.addInitScript(() => localStorage.setItem('mf-consent','no'));
        page.on('pageerror', e => { if (e.message !== 'firebase is not defined') errors.push(e.message); });
        await page.route('**/*', route => {
            const u = new URL(route.request().url()), file = path.join(__dirname,'..',u.pathname);
            if (u.host !== 'mathframe.test' || !fs.statSync(file, { throwIfNoEntry:false })?.isFile()) return route.abort();
            if (u.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
            const body = fs.readFileSync(file,'utf8').replace('    const sharedId = (params.get', `
                window.testLaser = {
                    packet:laserPacket,
                    peer:receiveLaser,
                    stress() {
                        for (let i=0; i<2000; i++) laserAdd(toWorld(100+i/10,300));
                        return [laser.pts.length,laserPacket().ls.length];
                    },
                    idle:()=>!laserRaf,
                    count:()=>items.length
                };
                const sharedId = (params.get`);
            return route.fulfill({ contentType:'application/javascript', body });
        });
        await page.goto('https://mathframe.test/pages/board.html');
        const el = s => page.locator(s);
        const sample = el('#bdStrokePreview.show path');
        await el('[data-c="#3e8bff"]').click();
        await el('.bd-size[data-s="16"]').click();
        await sample.waitFor();
        assert.equal(await sample.getAttribute('stroke-width'),'16');
        assert.equal(await sample.evaluate(p=>getComputedStyle(p).stroke),'rgb(62, 139, 255)');
        const range = el('#bdSizeR');
        await range.focus();
        await page.keyboard.press('End');
        await page.waitForFunction(()=>bdStrokePreview.querySelector('path').getAttribute('stroke-width')==='40');
        const r = await range.boundingBox();
        await page.mouse.move(r.x+r.width-7,r.y+r.height/2);
        await page.mouse.down();
        await page.mouse.move(r.x+7,r.y+r.height/2,{steps:5});
        await page.waitForFunction(()=>bdStrokePreview.querySelector('path').getAttribute('stroke-width')==='1');
        assert.equal(await range.inputValue(),'1');
        await page.mouse.up();
        await el('[data-tool=laser]').click();
        const canvas = await el('#bdCanvas').boundingBox();
        const start = () => page.mouse.move(canvas.x+200, canvas.y+300);
        await start();
        await page.mouse.down();
        await page.mouse.move(canvas.x+500,canvas.y+300,{steps:5});
        const layer = el('#bdLaser');
        const pixel = x=>layer.evaluate((c,x)=>[...c.getContext('2d').getImageData(x,300,1,1).data],x);
        // Read both pixels from one frame before the trail fades on slower runners.
        const frame=await page.waitForFunction(()=>{
            const layer=document.getElementById('bdLaser');
            const ctx=layer?.getContext('2d');
            if (!(ctx?.getImageData(500,300,1,1).data[3]>200)) return false;
            return {trail:ctx.getImageData(400,300,1,1).data[3],events:layer.style.pointerEvents,packet:testLaser.packet()};
        });
        const {trail,events,packet}=await frame.jsonValue();
        assert.equal(events,'none');
        assert.ok(trail>0,'live trail');
        const [points,coords] = await page.evaluate(()=>testLaser.stress());
        assert.ok(points<=160 && coords<=80);
        await page.waitForFunction(()=>testLaser.idle());
        assert.ok((await pixel(300))[3]>200,'hold keeps the pointer visible without redrawing');
        await page.mouse.up();
        await layer.waitFor({state:'detached'});
        await page.evaluate(p=>testLaser.peer('abc',{...p,color:'#0077ff'}),packet);
        await layer.waitFor();
        const [red,,blue] = await pixel(504);
        assert.ok(blue > red);
        await page.evaluate(p=>testLaser.peer('abc',{...p,lsOn:false}),packet);
        await layer.waitFor({state:'detached'});
        await page.emulateMedia({reducedMotion:'reduce'});
        await start(); await page.mouse.down();
        await page.mouse.move(canvas.x+500,canvas.y+300,{steps:5});
        await page.waitForFunction(()=>testLaser.idle());
        assert.ok((await pixel(500))[3]>200);
        assert.equal((await pixel(400))[3],0,'no moving trail');
        await page.mouse.up();
        await layer.waitFor({state:'detached'});
        assert.equal(await page.evaluate(()=>testLaser.count()),0);
        assert.deepEqual(errors,[]);
        console.log('Board laser and thickness passed: controls, keyboard, bounded input, peers, idle, reduced motion.');
    } finally { await browser.close(); }
})().catch(err=>{ console.error(err); process.exitCode=1; });
