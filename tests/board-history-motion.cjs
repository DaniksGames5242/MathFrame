// CHROMIUM_PATH=/usr/bin/chromium node tests/board-history-motion.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page = await browser.newPage({viewport:{width:1140,height:840},reducedMotion:'no-preference',colorScheme:'dark'});
        const errors = [];
        page.on('pageerror', e => { if (e.message !== 'firebase is not defined') errors.push(e.message); });
        await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
        await page.route('**/*', route => {
            const u = new URL(route.request().url()), file = path.join(__dirname,'..',u.pathname);
            if (u.host !== 'mathframe.test' || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
            if (u.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
            const body = fs.readFileSync(file, 'utf8')
                .replace('function drawMeasureTags(c, tags, level) {',
                    'function drawMeasureTags(c, tags, level) { tagsLog.push([c===cacheCtx,level,tags.used.length]);')
                .replace('    const sharedId = (params.get', [
                    '    const tagsLog = [];',
                    '    window.motionCheck = {ready:()=>cacheKey && !previewPending,',
                    '        commit, doUndo, doRedo, setTool, tagsLog,moving:()=>!!measureMotion,items:()=>items};',
                    '    const sharedId = (params.get'
                ].join('\n'));
            return route.fulfill({contentType:'application/javascript',body});
        });
        await page.goto('https://mathframe.test/pages/board.html');
        await page.waitForFunction(()=>window.motionCheck?.ready());
        const history = await page.evaluate(async () => {
            const {commit,doUndo,doRedo,items} = motionCheck;
            const line = {id:'a',t:'line',c:'ink',w:4,x1:-120,y1:0,x2:120,y2:0,z:1};
            const moved = {...line,y1:-90,y2:-90}, recolored = {...moved,c:'#abcd12'};
            const pen = {id:'b',t:'pen',c:'ink',w:5,p:[0,0,1,1,2,2,3,7],z:2};
            const tick = ()=>new Promise(requestAnimationFrame), log = [];
            for (const op of [{add:[line]}, {mod:[[line,moved]]}, {mod:[[moved,recolored]]},
                    {del:[recolored],add:[pen]}, {del:[pen]}, {add:[line]}]) {
                commit(op); await tick();
                const current = JSON.stringify(items());
                for (const [action,run] of [['undo',doUndo],['redo',doRedo]]) {
                    run(); await tick();
                    const layer = document.querySelector('[data-board-effect='+action+']');
                    const edge = layer.nextElementSibling;
                    const anim = layer.getAnimations()[0];
                    const frames = anim.effect.getKeyframes();
                    if (frames.some(frame=>frame.clipPath) || Number(frames.at(-1).opacity) !== 0)
                        throw new Error('History must blend whole outlines without cutting across the shape');
                    const key = document.getElementById(action==='undo' ? 'bdUndo' : 'bdRedo');
                    log.push([action, anim.effect.getTiming().duration, edge.style.pointerEvents,
                        edge.firstChild.getAnimations()[0].effect.getKeyframes().at(-1).translate,
                        key.getAnimations({subtree:true}).some(a=>a.id==='bd-'+action)]);
                }
                if (JSON.stringify(items()) !== current) throw new Error('Transition changed history');
            }
            return log;
        });
        assert.equal(history.length,12);
        for (const [kind,ms,pointer,travel,pulse] of history) {
            assert.ok(ms>=330 && ms<=400 && pulse);
            assert.equal(pointer,'none');
            assert.equal(travel,kind==='undo' ? '-50%' : '50%');
        }
        const toggle = async () => {
            await page.evaluate(()=>{
                motionCheck.tagsLog.length=0;
                document.querySelector('[data-cfg=ms]').click();
            });
            await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
            await page.waitForFunction(()=>!motionCheck.moving());
            return page.evaluate(()=>motionCheck.tagsLog);
        };
        const on = await toggle();
        assert.ok(on.some(([cache,t,count])=>!cache && t>0 && t<1 && count===1));
        assert.deepEqual(on.at(-1),[true,1,1]);
        const off = await toggle();
        assert.ok(off.some(([cache,t,count])=>!cache && t>0 && t<1 && count===1));
        assert.ok(off.every(([cache])=>!cache));
        for (const [tool,id] of [['select','bdPartial'],['eraser','bdPixelEraser'],['line','bdVector']]) {
            await page.evaluate(t=>motionCheck.setTool(t),tool);
            const button = page.locator('#'+id);
            const style = () => button.evaluate(async b=>{
                await Promise.all(b.getAnimations().map(a=>a.finished.catch(()=>{})));
                const cs = getComputedStyle(b);
                return [cs.backgroundColor,cs.color];
            });
            await button.hover();
            const before = await style();
            await button.click();
            await page.waitForFunction(id=>document.getElementById(id).ariaPressed==='true',id);
            const active = await style();
            assert.notEqual(active[0],before[0],id);
            assert.notEqual(active[0],active[1],id);
            await page.mouse.move(400,200);
            assert.deepEqual(await style(),active,id);
        }
        for (const mode of ['mf-perf','mf-no-motion','reduce']) {
            if (mode === 'reduce') await page.emulateMedia({reducedMotion:'reduce'});
            else await page.evaluate(mode=>document.documentElement.classList.add(mode),mode);
            const logs = await toggle();
            assert.ok(logs.every(([cache,t])=>cache && t===1));
            const shown = await page.evaluate(async () => {
                motionCheck.doUndo(); await new Promise(requestAnimationFrame);
                motionCheck.doRedo(); await new Promise(requestAnimationFrame);
                return document.querySelector('[data-board-effect]') !== null ||
                    bdUndo.getAnimations().some(a=>a.id==='bd-undo') || bdRedo.getAnimations().some(a=>a.id==='bd-redo');
            });
            assert.equal(shown,false);
            await page.evaluate(mode=>document.documentElement.classList.remove(mode),mode);
        }
        assert.deepEqual(errors,[]);
        console.log('Board history effects, moving labels, pressed buttons and reduced motion passed.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
