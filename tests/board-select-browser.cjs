// CHROMIUM_PATH=/usr/bin/chromium node tests/board-select-browser.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page = await browser.newPage({viewport:{width:1050,height:800},hasTouch:true});
        page.setDefaultTimeout(10000);
        const errors = [];
        page.on('pageerror', e => { if (e.message !== 'firebase is not defined') errors.push(e.message); });
        await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
        await page.route('**/*', route => {
            const u = new URL(route.request().url()), file = path.join(__dirname,'..',u.pathname);
            return u.host === 'mathframe.test' && fs.statSync(file,{throwIfNoEntry:false})?.isFile() ?
                route.fulfill({ path:file }) : route.abort();
        });
        await page.goto('https://mathframe.test/pages/board.html');
        const el = s=>page.locator(s);
        const list = el('.bd-options');
        await el('#bdTools .on').waitFor();
        await el('#bdMore').click();
        await el('#bdBg').click();
        await list.waitFor();
        assert.ok(await list.evaluate(e=>e.matches(':popover-open')));
        await list.locator('[data-index="1"]').click();
        assert.equal(await el('#bdBg').inputValue(),'grid');
        assert.ok(await el('#bdMoreMenu').isVisible());
        await el('#bdBg').tap();
        await list.waitFor();
        await page.keyboard.press('End');
        await page.keyboard.press('Enter');
        assert.equal(await el('#bdBg').inputValue(),'none');
        await el('#bdBg').press('Space');
        await page.keyboard.press('Home');
        await page.keyboard.press('Escape');
        assert.equal(await el('#bdBg').inputValue(),'none');
        assert.ok(await el('#bdMoreMenu').isVisible());
        await el('#bdBg').selectOption('cells');
        assert.equal(await el('#bdBg').inputValue(),'cells');
        await el('#bdCfg').click();
        await el('[data-cfg=ui]').selectOption('1.25');
        await el('[data-cfg=hl]').click();
        const rect = await list.boundingBox();
        assert.ok(rect.x>=0 && rect.x+rect.width<=1050 && rect.y>=0 && rect.y+rect.height<=800);
        await page.mouse.click(100,300);
        await list.waitFor({state:'detached'});
        await page.evaluate(()=>{
            const d = document.createElement('dialog');
            d.innerHTML = '<label>Точка<select id="dynamic"></select></label>';
            document.body.append(d);
            for (const text of ['A','B','C']) dynamic.add(new Option(text,text));
            dynamic.options[1].disabled=true;
            d.showModal();
        });
        await el('#dynamic').click();
        await list.waitFor();
        await page.evaluate(()=>dynamic.selectedIndex=2);
        await list.locator('[aria-selected=true][data-index="2"]').waitFor();
        await page.evaluate(()=>{dynamic.add(new Option('D','D')); dynamic.value='A';});
        await list.locator('[data-index="3"]').waitFor();
        await list.locator('[aria-selected=true][data-index="0"]').waitFor();
        await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
        assert.equal(await el('#dynamic').inputValue(),'C');
        await el('#dynamic').click();
        await list.locator('[data-index="3"]').click();
        assert.equal(await el('#dynamic').inputValue(),'D');
        await el('#dynamic').click();
        await page.evaluate(()=>dynamic.closest('dialog').remove());
        await list.waitFor({state:'detached'});
        assert.deepEqual(errors,[]);
        console.log('Board select passed: mouse, touch, keyboard, native selection, menu, dynamic dialog and options.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
