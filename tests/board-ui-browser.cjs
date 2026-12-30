// CHROMIUM_PATH=/usr/bin/chromium node tests/board-ui-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH });
    try {
        const page = await browser.newPage({ viewport:{ width:1280, height:720 }, colorScheme:'dark' });
        page.setDefaultTimeout(7500);
        const errors = [];
        page.on('pageerror', e => { if (e.message !== 'firebase is not defined') errors.push(e.message); });
        await page.route('**/*', route => {
            const u = new URL(route.request().url());
            if (u.host !== 'mathframe.test') return route.abort();
            const file = path.join(__dirname, '..', u.pathname);
            return fs.statSync(file, { throwIfNoEntry:false })?.isFile() ? route.fulfill({ path:file }) : route.abort();
        });
        await page.goto('https://mathframe.test/pages/board.html');
        const el = s => page.locator(s);
        const box = s => el(s).boundingBox();
        const click = s => el(s).click();
        const tool = id => click('[data-tool="' + id + '"]');
        const stable = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() =>
            requestAnimationFrame(() => resolve()))));
        const layout = () => page.evaluate(() => {
            const rect = id => document.getElementById(id).getBoundingClientRect();
            const props = rect('bdProps'), pages = rect('bdPages');
            return props.left >= 0 && props.right < pages.left && pages.right <= innerWidth &&
                props.bottom <= innerHeight && pages.bottom <= innerHeight && rect('bdStage').bottom <= innerHeight;
        });
        await el('#bdTools .on').waitFor();
        await el('#mf-consent').waitFor();
        const cookie = await box('#mf-consent');
        assert.ok(cookie.y + cookie.height < (await box('#bdProps')).y);
        await click('#mf-consent [data-v=no]');
        assert.ok((await box('#bdRedo')).x < (await box('#bdBoards')).x);
        assert.equal(await el('#bdBar #bdLeave').count(),0);
        assert.ok((await box('#bdBar')).height <= 44);
        assert.ok((await box('#bdUndo')).height >= 28);
        assert.ok(Math.abs((await box('#bdZoom')).x + (await box('#bdZoom')).width/2 - 640) < 1);
        assert.ok(await el('#bdDock').evaluate(d => d.scrollHeight === d.clientHeight));
        const sample = () => el('#bdCanvas').evaluate(c => {
            const pixel = c.getContext('2d').getImageData(300,300,1,1).data;
            return [...pixel].slice(0,3);
        });
        const [red,green,blue] = await sample();
        assert.ok(red < 40 && red === green && green === blue);
        assert.ok(await el('#bdLsBtn').isHidden());
        assert.ok(await el('#bdPenBtn').isVisible());
        const marker = el('[data-tool=marker]');
        await marker.hover();
        await el('.bd-tooltip.show kbd').waitFor();
        assert.equal(await el('.bd-tooltip kbd').textContent(),'M');
        assert.ok(await marker.evaluate(b => {
            const s = getComputedStyle(b);
            return s.outlineStyle==='solid' && s.outlineColor !== 'rgba(0, 0, 0, 0)' &&
                parseFloat(s.borderRadius) > 0 && (!CSS.supports('corner-shape:squircle') || ['squircle','superellipse(2)'].includes(s.cornerShape));
        }));
        const r = await marker.boundingBox();
        for (const sign of [-1,1]) {
            await page.mouse.move(r.x+r.width*(.5+sign*.3), r.y+r.height/2);
            await stable();
            assert.ok(await marker.evaluate((b, sign) => {
                const spot = getComputedStyle(b,'::before');
                return Number(b.style.getPropertyValue('--bd-x'))*sign > .4 &&
                    spot.pointerEvents === 'none' && spot.backgroundImage.includes('radial-gradient');
            }, sign));
        }
        assert.ok(await marker.evaluate(b => {
            b.click();
            return b.getAnimations().some(a => a.id === 'bd-press');
        }));
        await tool('line');
        await page.waitForFunction(() => !document.getElementById('bdLsBtn').hidden);
        assert.ok(await el('#bdVector').isVisible());
        assert.ok(await el('#bdPenBtn').isHidden());
        assert.ok(await el('[data-tool=line]').evaluate(b => b.ariaPressed === 'true' &&
            Number(b.parentNode.style.getPropertyValue('--bd-current')) === [...b.parentNode.children].indexOf(b)));
        await tool('pan');
        await el('#bdProps').waitFor({ state:'hidden' });
        await tool('select');
        await el('#bdPartial').waitFor();
        await tool('pen');
        await page.evaluate(() => { bdZoomIn.click(); bdZoomIn.click(); });
        await page.waitForFunction(() => bdZoom.textContent === '156%');
        await click('#bdZoom');
        await page.waitForFunction(() => bdZoom.textContent === '100%');
        await click('#bdShapesBtn');
        await click('[aria-controls=bdGroup1]');
        await page.waitForFunction(() => document.querySelector('[aria-controls=bdGroup1]').ariaPressed==='true');
        await click('[data-cons=mid]');
        await el('#bdShapeMenu').waitFor({ state:'hidden' });
        await tool('pen');
        const checkTab = async index => {
            await page.waitForFunction(i => {
                const b = document.getElementById('bdGroup'+i);
                return Math.abs(b.getBoundingClientRect().left - b.parentNode.getBoundingClientRect().left) < 2;
            },index);
            const active = await page.evaluate(() => {
                const tab = bdShapeMenu.querySelector('[aria-pressed=true]');
                const section = document.getElementById(tab.getAttribute('aria-controls'));
                return [section.id, tab.tabIndex, Math.abs(section.getBoundingClientRect().left -
                    section.parentNode.getBoundingClientRect().left) < 2,
                    [...bdShapeMenu.querySelectorAll('.bd-shelf button')].every(b => b.tabIndex === (section.contains(b) ? 0 : -1))];
            });
            assert.deepEqual(active,['bdGroup'+index,0,true,true]);
        };
        await click('#bdShapesBtn');
        await checkTab(1);
        assert.ok((await box('#bdShapeMenu')).width <= 390);
        // Close before the transition completes. Reopening also has to restore the viewport.
        await page.evaluate(() => {
            for (const i of [2,0,2]) document.querySelector('[aria-controls=bdGroup'+i+']').click();
            bdShapesBtn.click();
        });
        await el('#bdShapeMenu').waitFor({state:'hidden'});
        await click('#bdShapesBtn');
        await checkTab(2);
        await el('[aria-controls=bdGroup2]').press('ArrowLeft');
        await checkTab(1);
        await page.keyboard.press('Home');
        await checkTab(0);
        await page.keyboard.press('End');
        await checkTab(2);
        await page.keyboard.press('Escape');
        await click('#bdCfg');
        const toggle = el('[data-cfg=ms]');
        const knob = () => toggle.evaluate(input => parseFloat(getComputedStyle(input,'::before').left));
        const off = await knob();
        const t = await toggle.boundingBox();
        await page.mouse.move(t.x+t.width/2,t.y+t.height/2);
        await page.mouse.down();
        const settled = () => toggle.evaluate(input => Promise.all(input.getAnimations({subtree:true}).map(a => a.finished)));
        await settled();
        assert.ok(await toggle.evaluate(el=>parseFloat(getComputedStyle(el,'::before').scale)>1.2));
        await page.mouse.up();
        await settled();
        const on = await knob();
        assert.ok(on > off);
        // Inspect both directions at a fixed time, independent of browser frame rate.
        for (const checked of [false,true]) {
            const sample = await toggle.evaluate(input => {
                input.click();
                const run = input.getAnimations().find(a => a.transitionProperty==='--bd-travel');
                run.currentTime = run.effect.getTiming().duration * .3;
                const style = getComputedStyle(input,'::before');
                return [parseFloat(style.left),parseFloat(style.scale)];
            });
            assert.ok(sample[0] > off && sample[0] < on && sample[1] > 1.25);
            await settled();
            assert.equal(await knob(),checked ? on : off);
        }
        await toggle.press('Space');
        assert.ok(!await toggle.isChecked());
        await el('[data-cfg=snap]').uncheck();
        assert.ok(await el('[data-cfg=sr]').isEnabled() && await el('[data-cfg=sV]').isDisabled());
        await el('[data-cfg=snap]').check();
        await page.keyboard.press('Escape');
        for (const id of ['bdFig','bdInstr','bdCfg','bdMore','bdPageLbl','bdPenBtn']) {
            await click('#'+id);
            const selector = '#' + await el('#'+id).getAttribute('aria-controls');
            await el(selector).waitFor();
            const r = await box(selector);
            assert.ok(r.y>=0 && r.x>=0 && r.x+r.width<=1281 && r.y+r.height<=721,selector);
            await page.keyboard.press('Escape');
            await el(selector).waitFor({ state:'hidden' });
        }
        await click('#bdBoards');
        const list = await box('#bdBoardsDlg'), boards = await box('#bdBoards');
        assert.ok(list.width<390 && list.y>=boards.y+boards.height && Math.abs(list.x-boards.x)<5);
        await click('#bdBoards');
        await el('#bdBoardsDlg').waitFor({state:'hidden'});
        await click('#bdGraph');
        const plot = await box('#bdMathDlg'), dock = await box('#bdDock');
        assert.ok(plot.width<480 && plot.height<640 && plot.x>=dock.x+dock.width);
        await click('#bdMore');
        await el('#bdMathDlg').waitFor({state:'hidden'});
        for (const id of ['bdDlApp','bdAbout']) {
            const details = el('#'+id);
            const summary = details.locator('summary');
            await summary.hover();
            await summary.evaluate(s=>Promise.allSettled(s.getAnimations().map(a=>a.finished)));
            for (const open of [true,false]) {
                assert.ok(await details.evaluate(d => {
                    const row=d.querySelector('summary');
                    row.click();
                    const anim=d.getAnimations().find(a=>a.effect.getKeyframes().some(k=>k.height));
                    if (!anim) return false;
                    anim.currentTime=anim.effect.getTiming().duration/2;
                    // During height clipping, an outer outline leaves only the corners.
                    return getComputedStyle(row).boxShadow.includes('inset');
                }));
                await details.evaluate(d=>Promise.all(d.getAnimations().map(a=>a.finished)));
                assert.equal(await details.evaluate(d=>d.open),open);
            }
        }
        await page.keyboard.press('Escape');
        await click('#bdFull');
        assert.equal((await box('#board')).y,0);
        await page.keyboard.press('Escape');
        await page.evaluate(() => document.documentElement.classList.add('light'));
        await stable();
        assert.ok((await sample()).every(c => c >= 204));
        for (const mode of ['mf-perf','mf-no-motion']) {
            await page.evaluate(mode => document.documentElement.classList.add(mode),mode);
            const state = await page.evaluate(() => {
                bdZoomIn.click();
                bdCfg.click();
                return [bdZoom.textContent, getComputedStyle(bdCfgMenu).animationName, getComputedStyle(bdTools,'::before').transitionDuration,
                    getComputedStyle(document.querySelector('[data-cfg=ms]'),'::before').transitionDuration,
                    bdZoomIn.getAnimations().some(a => a.id === 'bd-press')];
            });
            assert.deepEqual(state,['125%','none','0s','0s',false]);
            await page.evaluate(mode => { bdZoom.click(); bdCfg.click(); document.documentElement.classList.remove(mode); },mode);
        }
        await page.emulateMedia({ reducedMotion:'reduce' });
        await page.setViewportSize({width:1366,height:990});
        for (const scale of ['1.25','1.5','1']) {
            if (await el('#bdCfgMenu').isHidden()) await click('#bdCfg');
            await el('[data-cfg=ui]').selectOption(scale);
            await stable();
            assert.ok(await layout(),'Overlapping panels at '+scale);
            await click('#bdShapesBtn');
            await click('[aria-controls=bdGroup2]');
            await stable();
            const r = await box('#bdShapeMenu');
            assert.ok(r.x>=0 && r.y>=0 && r.x+r.width<=1366 && r.y+r.height<=990,JSON.stringify({scale,r}));
            assert.ok(await el('#bdGroup2').evaluate(b => {
                const r = b.getBoundingClientRect();
                return Math.abs(r.x - b.parentElement.getBoundingClientRect().x) < 3;
            }), 'Wrong tab at '+scale);
            await page.keyboard.press('Escape');
        }
        for (const width of [1024,840,641,412,390,320]) {
            await page.setViewportSize({width,height:760});
            await stable();
            assert.ok(await layout(),'Overlapping panels at '+width);
            await click('#bdShapesBtn');
            await click('[aria-controls=bdGroup2]');
            await stable();
            assert.ok(await el('#bdShapeMenu').evaluate(m => {
                const b = m.getBoundingClientRect();
                return b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight &&
                    [...m.querySelectorAll('.bd-mi')].every(item => item.scrollWidth <= item.clientWidth + 1);
            }), 'Shape menu clipped at '+width);
            await page.keyboard.press('Escape');
        }
        assert.deepEqual(errors,[]);
        console.log('Board UI passed: toolbars, menus, themes, zoom, motion settings and narrow screens');
    } finally { await browser.close(); }
})().catch(err => { console.error(err); process.exitCode = 1; });
