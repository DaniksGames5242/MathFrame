// CHROMIUM_PATH=/usr/bin/chromium node tests/board-handwriting-browser.cjs
// Данные распознавания остаются в браузере. Вместо внешнего сервиса отвечает перехватчик.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page = await browser.newPage({viewport:{width:1180,height:800}});
        const errors = [], replies = [];
        let release, requests = 0;
        page.on('pageerror', e => { if (!e.message.includes('firebase is not defined')) errors.push(e.message); });
        await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
        await page.route('**/*',async route=>{
            const u = new URL(route.request().url()), file = path.join(__dirname,'..',u.pathname);
            if (u.pathname==='/api/ai-task') errors.push('AI request');
            if (u.host==='inputtools.google.com') {
                requests++;
                const text = replies.shift();
                if (text==='wait') await new Promise(resolve=>{release=resolve;});
                return route.fulfill({json:['SUCCESS',[['',[text || 'Привет']]]],headers:{'access-control-allow-origin':'*'}});
            }
            if (u.host!=='mathframe.test' || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
            if (u.pathname!=='/assets/js/board.js') return route.fulfill({path:file});
            const body = fs.readFileSync(file,'utf8').replace('    const sharedId = (params.get',
                '    window.inkState = ()=>({items,busy:hand.busy.length,due:hand.due});\n    const sharedId = (params.get');
            return route.fulfill({body,contentType:'application/javascript'});
        });
        await page.goto('https://mathframe.test/pages/board.html');
        const click = s=>page.locator(s).click();
        const stroke = async y=>{
            await page.mouse.move(350,y);
            await page.mouse.down();
            await page.mouse.move(399,y+38,{steps:9});
            await page.mouse.up();
        };
        const items = ()=>page.evaluate(()=>inkState().items.map(it=>it.t));
        const idle = async()=>page.waitForFunction(()=>!inkState().busy && !inkState().due);
        await click('#bdCfg');
        await page.locator('[data-cfg=hd]').press('Home');
        await click('#bdCfg');
        await click('#bdHand');
        await stroke(210);
        await click('#bdPageAdd');
        await idle();
        assert.equal(requests,0);
        await stroke(300);
        await idle();
        assert.deepEqual(await items(),['pen','text']);
        await click('#bdUndo');
        assert.deepEqual(await items(),['pen','pen']);
        replies.push('wait');
        await stroke(364);
        await page.waitForRequest(r=>r.url().includes('inputtools.google.com'));
        await click('#bdPagePrev');
        release();
        await idle();
        await stroke(212);
        replies.push('строка','scribble');
        await stroke(420);
        await idle();
        assert.deepEqual(await items(),['pen','pen','pen','pen','pen']);
        assert.equal(requests,4);
        assert.deepEqual(errors,[]);
        console.log('Handwriting: signed-out input, undo, page changes, delayed and partial responses passed.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
