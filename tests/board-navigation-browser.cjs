// CHROMIUM_PATH=/usr/bin/chromium node tests/board-navigation-browser.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {chromium}=require('playwright');

(async()=>{
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page=await browser.newPage({viewport:{width:1250,height:810},colorScheme:'dark'});
        const errors=[];
        page.setDefaultTimeout(7500);
        page.on('pageerror',e=>{ if(e.message!=='firebase is not defined') errors.push(e.message); });
        await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
        await page.route('**/*',route=>{
            const u=new URL(route.request().url()), file=path.join(__dirname,'..',u.pathname);
            if(u.host!=='mathframe.test'||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
            if(u.pathname!=='/assets/js/board.js') return route.fulfill({path:file});
            const body=fs.readFileSync(file,'utf8').replace('    const sharedId = (params.get',`
                window.navTest={
                    ready:()=>cacheKey&&!previewPending,
                    seed() {
                        pages=[{id:'p1',name:'Геометрия'},{id:'p2',name:'Алгебра'}];
                        const text=(x,y,text,id,pg)=>({t:'text',x,y,text,id,pg,s:32,c:'ink',z:1});
                        items=[text(-310,-170,'Угол между прямыми','a'),
                            text(2800,1600,'Вписанный угол','b'),
                            text(45,180,'<i> Угол альфа','c','p2'),
                            {...text(0,0,'Угол скрыт','d'),hid:true}];
                        pageBar();render();
                    },
                    many(){for(let i=0;i<65;i++) items.push({id:'m'+i,t:'text',x:i*12,y:300,text:'Запись '+i,s:14,c:'ink'});},
                    state:()=>({view,curPage,sel,zoom:!!zoomMotion,mark:searchMark?.it.id,undo:undo.length,
                        boxes:items.filter(inView).map(it=>{const b=bounds(it);return [toScreen(b.x,b.y),toScreen(b.x+b.w,b.y+b.h)]}),W,H})
                };
                const sharedId = (params.get`);
            return route.fulfill({contentType:'application/javascript',body});
        });
        await page.goto('https://mathframe.test/pages/board.html');
        await page.waitForFunction(()=>window.navTest?.ready());
        await page.evaluate(()=>navTest.seed());
        const state=()=>page.evaluate(()=>navTest.state());
        const settled=()=>page.waitForFunction(()=>!navTest.state().zoom);
        const input=page.locator('#bdSearchIn'), panel=page.locator('#bdSearch');
        const stable=async()=>page.evaluate(async()=>{
            await Promise.allSettled(bdSearch.getAnimations({subtree:true}).map(a=>a.finished));
            await new Promise(requestAnimationFrame);
        });
        const shot=async n=>{if(process.env.BOARD_NAV_SHOTS){await stable();await page.screenshot({path:process.env.BOARD_NAV_SHOTS+'/'+n+'.png'});}};
        await page.keyboard.press('Control+f');
        await input.waitFor();
        assert.equal(await page.locator('#bdFitSelection').isDisabled(),true);
        await shot('nav-start');
        await input.fill('уГол');
        assert.equal(await page.locator('#bdSearchRes mark').count(),3);
        assert.equal(await page.locator('#bdSearchRes i').count(),0);
        await page.keyboard.press('ArrowDown');
        assert.equal(await input.getAttribute('aria-activedescendant'),'bdMatch1');
        await shot('nav-options');
        assert.deepEqual((await state()).sel,[]);
        await page.keyboard.press('Enter');
        await settled();
        const landed=await state();
        assert.deepEqual(landed.sel,['b']);
        assert.equal(landed.mark,'b');
        assert.ok(landed.boxes[1][0].x>0 && landed.boxes[1][1].x<landed.W);
        assert.ok(landed.boxes[1][0].y>0 && landed.boxes[1][1].y<landed.H);
        assert.equal(await input.getAttribute('aria-expanded'),'false');
        await shot('nav-fold');
        await page.keyboard.press('Enter');
        await settled();
        assert.equal((await state()).curPage,'p2');
        assert.deepEqual((await state()).sel,['c']);
        await page.keyboard.press('Shift+Enter');
        await settled();
        assert.equal((await state()).curPage,'p1');
        assert.deepEqual((await state()).sel,['b']);
        await page.keyboard.press('Escape');
        await panel.waitFor({state:'hidden'});
        assert.equal((await state()).mark,undefined);
        await page.keyboard.press('Shift+1'); await settled();
        const all=await state();
        assert.ok(all.view.k<.45);
        assert.ok(all.boxes.every(([a,b])=>a.x>0&&a.y>0&&b.x<all.W&&b.y<all.H));
        await page.keyboard.press('Shift+2'); await settled();
        const selected=await state();
        assert.ok(selected.view.k>1.5);
        assert.equal(await page.locator('#bdZoom').textContent(),Math.round(selected.view.k*100)+'%');
        // A wheel gesture must cancel a flight immediately.
        const interrupted=await page.evaluate(()=>{
            document.dispatchEvent(new KeyboardEvent('keydown',{code:'Digit1',shiftKey:true}));
            const moving=navTest.state().zoom;
            bdCanvas.dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY:5}));
            return [moving,navTest.state().zoom];
        });
        assert.deepEqual(interrupted,[true,false]);
        await page.evaluate(()=>navTest.many());
        await page.locator('#bdSearchBtn').click();
        await input.fill('запись');
        await page.keyboard.press('ArrowUp');
        assert.equal(await input.getAttribute('aria-activedescendant'),'bdMatch64');
        await stable();
        const pos=(await state()).view;
        await page.locator('#bdSearchRes').hover();
        await page.mouse.wheel(0,-95);
        await page.evaluate(()=>new Promise(requestAnimationFrame));
        assert.deepEqual((await state()).view,pos);
        await page.setViewportSize({width:360,height:580});
        await page.evaluate(()=>document.documentElement.classList.add('light'));
        await shot('nav-narrow');
        assert.ok(await panel.evaluate(d=>{
            const r=d.getBoundingClientRect();
            return r.x>=0 && r.right<=innerWidth && r.bottom<=innerHeight && d.scrollWidth<=d.clientWidth+1;
        }));
        await page.locator('#bdSearchClose').click();
        for(const mode of ['mf-no-motion','mf-perf','reduce']){
            if(mode==='reduce') await page.emulateMedia({reducedMotion:'reduce'});
            else await page.evaluate(m=>document.documentElement.classList.add(m),mode);
            await page.keyboard.press('Shift+1');
            assert.equal((await state()).zoom,false);
            await page.evaluate(m=>document.documentElement.classList.remove(m),mode);
        }
        assert.equal((await state()).undo,0);
        assert.deepEqual(errors,[]);
        console.log('Board navigation passed: search across pages, keyboard, framing, interruption, narrow layout, reduced motion.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
