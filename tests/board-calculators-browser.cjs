// CHROMIUM_PATH=/usr/bin/chromium node tests/board-calculators-browser.cjs
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page = await browser.newPage({viewport:{width:1250,height:840},colorScheme:'dark'});
        page.setDefaultTimeout(10000);
        const errors = [];
        page.on('pageerror', e => { if (e.message !== 'firebase is not defined') errors.push(e.message); });
        await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
        await page.route('**/*', route => {
            const u = new URL(route.request().url()), file = path.join(__dirname,'..',u.pathname);
            if (u.host !== 'mathframe.test' || !fs.statSync(file, {throwIfNoEntry:false})?.isFile()) return route.abort();
            if (u.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
            const body = fs.readFileSync(file, 'utf8').replace('    const sharedId = (params.get', [
                '    window.calcTest = {',
                '        add(text) { const i = {t:"text",text,id:rid(12),s:18,x:20,y:10,w:0,c:"ink",z:newZ()};',
                '            commit({add:[i]}); selectMade([i]); },',
                '        items:()=>items, undo:doUndo,',
                '        permissions(patch) { shared = {owner:false,mode:"edit",peers:new Map(),cursorMotion:new Map(),',
                '            ref:{update:async patch=>{window.saved = patch;}}, ...patch}; syncOwnerCfg(); }',
                '    };',
                '    const sharedId = (params.get'
            ].join('\n'));
            return route.fulfill({contentType:'application/javascript',body});
        });
        await page.goto('https://mathframe.test/pages/board.html');
        const el = s=>page.locator(s);
        await el('#bdTools .on').waitFor();
        const open = async id => {
            await el('#bdMore').click();
            if (!await el('#bdCalculators').evaluate(e=>e.open)) await el('#bdCalculators summary').click();
            await el('[data-calc='+id+']').click();
            const box = el('.bd-calc-window[data-service='+id+']');
            await box.locator('[data-get]:enabled').waitFor();
            return box;
        };
        const frame = box=>box.frameLocator('iframe');
        const click = (box,action)=>box.locator('[data-'+action+']').click();
        const add = text=>page.evaluate(s=>calcTest.add(s),text);
        const last = ()=>page.evaluate(()=>calcTest.items().at(-1));
        const drag = async (target,dx,dy)=>{
            const b = await target.boundingBox(), x = b.x+b.width/2, y = b.y+b.height/2;
            await page.mouse.move(x,y); await page.mouse.down();
            await page.mouse.move(x+dx,y+dy,{steps:5}); await page.mouse.up();
        };
        await page.evaluate(() => {
            window.calcEffects = [];
            const animate = Element.prototype.animate;
            Element.prototype.animate = function(frames, opts) {
                if (opts?.id?.startsWith('bd-calc-')) calcEffects.push(opts.id);
                return animate.call(this, frames, opts);
            };
        });
        const basic = await open('basic');
        await add('12 × 3');
        await click(basic,'get');
        await frame(basic).locator('.calc-eq').click();
        await click(basic,'send');
        assert.equal((await last()).text,'36');
        await page.evaluate(()=>calcTest.undo());
        assert.equal((await last()).text,'12 × 3');
        const before = await basic.boundingBox();
        await drag(basic.locator('header .bd-calc-move'),-232,60);
        await drag(basic.locator('.bd-calc-grip'),85,43);
        const after = await basic.boundingBox();
        assert.ok(after.x<before.x-200 && after.y>before.y+50);
        assert.ok(after.width>before.width+75 && after.height>before.height+35);
        await click(basic,'fold');
        await basic.evaluate(e=>Promise.all(e.getAnimations().map(a=>a.finished)));
        await page.waitForFunction(()=>document.querySelector('.bd-calc-window.folded'));
        assert.ok((await basic.boundingBox()).height<=42);
        await click(basic,'fold');
        assert.equal(await frame(basic).locator('.calc-main').textContent(),'36');
        await page.evaluate(()=>document.documentElement.classList.add('light'));
        await frame(basic).locator('html.light').waitFor();
        const calc = await open('calc');
        assert.equal(await el('.bd-calc-window').count(),2);
        await add('15+9');
        await click(calc,'get');
        await frame(calc).locator('.alg-answer-big').first().waitFor();
        await click(calc,'send');
        assert.match((await last()).text,/24/);
        await click(calc,'close'); await click(basic,'close');
        await basic.waitFor({state:'detached'});
        assert.deepEqual(await page.evaluate(()=>calcEffects),['bd-calc-fold','bd-calc-fold','bd-calc-close','bd-calc-close']);
        await page.emulateMedia({reducedMotion:'reduce'});
        const geo = await open('geo');
        await add('В квадрате сторона 5 см. Найдите площадь.');
        await click(geo,'get');
        assert.match(await frame(geo).locator('.gp-input').inputValue(),/квадрате/);
        await frame(geo).locator('[data-id=quad]').click();
        await click(geo,'send');
        assert.match((await last()).text,/площадь = 25/);
        await click(geo,'fold');
        assert.equal((await geo.boundingBox()).height,40);
        await click(geo,'close');
        assert.equal(await geo.count(),0);
        assert.equal(await page.evaluate(()=>calcEffects.length),4);
        const plot = await open('plot');
        await add('x^2+2');
        await click(plot,'get'); await click(plot,'send');
        assert.equal((await last()).t,'plot');
        await click(plot,'close');
        await page.setViewportSize({width:360,height:720});
        const conv = await open('conv');
        const unit = frame(conv).locator('select.conv-select').first();
        await unit.click();
        await frame(conv).locator('.bd-options [role=option]').first().click();
        await add('24');
        await click(conv,'get');
        assert.equal(await frame(conv).locator('.conv-input').inputValue(),'24');
        await click(conv,'send');
        assert.equal((await last()).text,await frame(conv).locator('.conv-output').textContent());
        await page.setViewportSize({width:320,height:500});
        await page.waitForFunction(()=>document.querySelector('.bd-calc-window').getBoundingClientRect().right<=320);
        await click(conv,'close');
        const more = await open('more');
        await frame(more).locator('.conv-chip.on').first().waitFor();
        const permissions = obj=>page.evaluate(patch=>calcTest.permissions(patch),obj);
        await permissions({mode:'view'});
        assert.ok(await more.locator('[data-send]').isDisabled());
        await permissions({noCalc:true});
        assert.equal(await el('.bd-calc-window').count(),0);
        assert.ok(await el('#bdCalculators').evaluate(e=>e.hidden));
        await permissions({owner:true,noCalc:true});
        assert.ok(!await el('#bdCalculators').evaluate(e=>e.hidden));
        await page.evaluate(()=>bdNoCalc.click());
        assert.equal(await page.evaluate(()=>saved.noCalc),false);
        assert.deepEqual(errors,[]);
        console.log('Board calculators passed: services, resize, move, import, export, undo, themes, mobile and owner controls.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
