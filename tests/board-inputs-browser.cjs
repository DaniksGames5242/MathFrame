// CHROMIUM_PATH=/usr/bin/chromium node tests/board-inputs-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport:{ width:390, height:844 }, hasTouch:true, isMobile:true });
        const errors = [];
        page.on('pageerror', e => { if (!e.message.includes('firebase is not defined')) errors.push(e.message); });
        await page.route('**/*', route => {
            const u = new URL(route.request().url()), file = path.join(__dirname,'..',u.pathname);
            if (u.host !== 'mathframe.test' || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
            return route.fulfill({ path:file });
        });
        await page.goto('https://mathframe.test/pages/board.html');
        const el = s => page.locator(s), tap = s => el(s).tap(), key = k => page.keyboard.press(k);
        const box = s => el(s).boundingBox();
        await tap('#mf-consent [data-v=no]');
        await tap('[data-tool=text]');
        await page.touchscreen.tap(290,680);
        await page.keyboard.insertText('Цена 123,45 × 6');
        await page.waitForFunction(()=>document.querySelector('.bd-text-outline').getBoundingClientRect().bottom <
            document.getElementById('bdDock').getBoundingClientRect().top);
        await tap('.bd-fxbtn');
        await el('#bdFx').waitFor();
        await el('#bdFx').evaluate(el=>Promise.allSettled(el.getAnimations().map(a=>a.finished)));
        const frame = await box('.bd-text-outline');
        assert.ok(frame.x+frame.width<390 && frame.y+frame.height<(await box('#bdFx')).y);
        await page.keyboard.type('x+3');
        await key('Escape');
        await key('Control+Enter');
        await tap('#bdPageAdd');
        for (const id of ['nline','ucirc','table']) {
            await tap('#bdFig');
            await tap('[data-pr='+id+']');
            await el('#bdPresetMenu').waitFor({state:'hidden'});
            const [a,b] = await page.evaluate(()=>{
                const cv=document.querySelector('#bdCanvas'), g=cv.getContext('2d');
                const {width:w,height:h}=cv;
                const line=g.getImageData(0,0,w,h).data;
                let left=w,right=0;
                for(let y=0;y<h;y++) for(let x=0;x<w;x++){
                    const i=(y*w+x)*4;
                    if (Math.abs(line[i]-line[0])>100) { left=Math.min(x,left);right=Math.max(x,right); }
                }
                return [left/w,right/w];
            });
            assert.ok(a>.006 && b<.994 && b>a, id+' '+a+' '+b);
            await tap('#bdUndo');
        }
        await tap('#bdGraph');
        await tap('#bdFns .mfld');
        await page.keyboard.type('x+2');
        await tap('#bdFnAdd');
        await el('#bdFns .mfld').last().tap();
        await page.keyboard.type('x+');
        await tap('#bdMathOk');
        assert.ok(await el('#bdMathDlg').isVisible());
        await el('#bdFns .mfld').last().tap();
        await key('End');
        await page.keyboard.type('3');
        await el('#bdX0').fill('6');
        await el('#bdX1').fill('-6');
        await tap('#bdMathOk');
        assert.equal(await el('#bdX0').getAttribute('aria-invalid'),'true');
        await el('#bdX0').fill('-6,5');
        await el('#bdX1').fill('6');
        await tap('#bdMathOk');
        await el('#bdMathDlg').waitFor({state:'hidden'});
        assert.deepEqual(errors,[]);
        console.log('Mobile text, formula keyboard, preset bounds and multi-function plot validation passed.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
