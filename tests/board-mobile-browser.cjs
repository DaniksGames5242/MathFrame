// Run with Playwright and CHROMIUM_PATH, as for the other board browser checks.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const problem = 'Построй куб с ребром 14.';
(async()=>{
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page=await browser.newPage({viewport:{width:390,height:830},isMobile:true,hasTouch:true,deviceScaleFactor:2});
        const errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        await page.route('**/*',route=>{
            const u=new URL(route.request().url());
            if(u.hostname!=='mathframe.test')return route.abort();
            if(u.pathname==='/api/ai-task')return route.fulfill({json:{sketch:{solid:{kind:'cube',dimensions:[14]}}}});
            const file=path.join(process.cwd(),u.pathname);
            if(!fs.existsSync(file)||!fs.statSync(file).isFile())return route.abort();
            if(u.pathname==='/assets/js/board.js'){
                const body=fs.readFileSync(file,'utf8').replace('    const sharedId = (params.get',`    window.mobileQa={
                    ready:()=>W>100&&localId&&!!$('bdMobileAll'),
                    select:()=>{stopZoom();view={x:-W/2,y:-H/2,k:1};items=[{...toWorld(18,90),id:'problem',z:1,c:'ink',t:'text',text:${JSON.stringify(problem)},s:14,w:0}];selectMade(items);},
                    inspect:()=>{const solid=items.find(x=>x.t==='solid');const tags={used:[]};if(solid)drawMeasures(ctx,solid,tags);return {buffered:bufferedBoard,desync:displayCtx.getContextAttributes?.().desynchronized,alpha:displayCtx.getImageData(0,0,1,1).data[3],yaw:solid?.yaw,values:tags.used.map(t=>t.t),ms:bcfg.ms};}
                }; const sharedId = (params.get`);
                return route.fulfill({contentType:'application/javascript',body});
            }
            return route.fulfill({path:file});
        });
        await page.goto('http://mathframe.test/pages/board.html');
        await page.waitForFunction(()=>window.mobileQa?.ready());
        const decline=page.locator('#mf-consent button').filter({hasText:'Отказаться'});if(await decline.count())await decline.click();
        for(const width of [320,390,430]){
            await page.setViewportSize({width,height:830});
            await page.evaluate(()=>window.mobileQa.select());
            await page.locator('.bd-task-actions:not([hidden]) [data-action=sketch]').waitFor({state:'visible'});
            await page.locator('.bd-task-actions:not([hidden])').evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished.catch(()=>{}))));
            const layout=await page.evaluate(()=>{
                const el=id=>document.getElementById(id), dims=id=>[el(id).clientWidth,el(id).scrollWidth];
                const pane=document.querySelector('.bd-task-actions:not([hidden])'), rect=pane.getBoundingClientRect(), buttons=[...pane.querySelectorAll('button')].map(b=>({a:b.dataset.action,rect:b.getBoundingClientRect().toJSON()}));
                return {bar:dims('bdBar'),dock:dims('bdDock'),rect:rect.toJSON(),buttons,dockTop:el('bdDock').getBoundingClientRect().top};
            });
            assert.deepEqual(layout.bar,[width,width]);assert.deepEqual(layout.dock,[width,width]);
            assert.equal(Math.round(layout.rect.bottom),Math.round(layout.dockTop));assert.equal(new Set(layout.buttons.map(b=>Math.round(b.rect.top))).size,1);
            assert.ok(layout.buttons.every(b=>b.rect.left>=layout.rect.left&&b.rect.right<=layout.rect.right));
        }
        await page.locator('.bd-task-actions:not([hidden]) [data-action=sketch]').tap();
        await page.locator('#bdMobileRotate').waitFor({state:'visible'});
        if(!(await page.evaluate(()=>window.mobileQa.inspect().ms)))await page.locator('#bdMobileMeasure').tap();
        const initial=await page.evaluate(()=>window.mobileQa.inspect());
        assert.equal(initial.buffered,true);assert.equal(initial.desync,false);assert.equal(initial.alpha,255);assert.deepEqual(initial.values,Array(12).fill('14'));
        await page.locator('#bdMobileRotate').tap();
        const rotated=await page.evaluate(()=>window.mobileQa.inspect());assert.notEqual(rotated.yaw,initial.yaw);assert.deepEqual(rotated.values,initial.values);
        await page.locator('#bdUndo').tap();await page.waitForFunction(y=>window.mobileQa.inspect().yaw===y,initial.yaw);
        await page.locator('#bdMobileAll').tap();await page.locator('#bdMobileToolsMenu').waitFor({state:'visible'});
        assert.equal(await page.locator('#bdMobileToolsMenu').evaluate(e=>e.scrollWidth-e.clientWidth),0);
        await page.locator('[data-mobile-source="tool:pan"]').tap();
        assert.equal(await page.locator('#bdMobileAllName').textContent(),'Рука');
        await page.locator('#bdMore').tap();await page.locator('[data-mobile-source="bdSearchBtn"]').tap();await page.locator('#bdSearch').waitFor({state:'visible'});
        await page.locator('#bdSearchClose').tap();
        await page.locator('#bdTools [data-tool=pen]').tap();
        const nativeStyle=()=>page.locator('#bdTools').evaluate(e=>{
            const b=getComputedStyle(e.querySelector('[data-tool=pen]')), p=getComputedStyle(e,'::before'), g=getComputedStyle(e);
            return {button:[b.color,b.backgroundColor,b.borderRadius,b.getPropertyValue('corner-shape'),b.transition],highlight:[p.backgroundColor,p.boxShadow,p.borderRadius,p.getPropertyValue('corner-shape'),p.transition],panel:[g.backgroundColor,g.border,g.borderRadius,g.getPropertyValue('corner-shape')]};
        });
        const mobileStyle=await nativeStyle();
        await page.setViewportSize({width:1280,height:830});
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('#bdDock')).flexDirection==='column');
        const desktopStyle=await nativeStyle();
        if(await page.evaluate(()=>CSS.supports('corner-shape:squircle')))assert.deepEqual(desktopStyle,mobileStyle,'Native controls, shadow and animation parameters must match at desktop and phone widths');
        else {
            // Older WebViews use the modern PC radius as a fallback. Only radii may differ.
            for(const v of [desktopStyle,mobileStyle]){v.button.splice(2,2);v.highlight.splice(2,2);v.panel.splice(2,2);}
            assert.deepEqual(desktopStyle,mobileStyle);
        }
        assert.deepEqual(errors.filter(e=>e!=='firebase is not defined'),[]);
        console.log('Mobile board: 320/390/430, fixed task actions, exact 3D, undo, tools, search, buffered frames passed');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
