// Run with Playwright and CHROMIUM_PATH, as for the other board browser checks.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const problem = 'Построй куб с ребром 14.';
(async()=>{
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        const page=await browser.newPage({viewport:{width:390,height:830},isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'no-preference'});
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
                    viewportReady:()=>Math.abs(W*uiZ-stage.clientWidth)<.5&&Math.abs(H*uiZ-stage.clientHeight)<.5,
                    currentTool:()=>tool,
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
        // Wait for actual finite CSS/WAAPI animation completions, not a
        // hard-coded timeout; layout checks must be made in the resting state.
        const settlePanels=()=>page.evaluate(async()=>{
            await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
            const ids=['#bdBar','#bdDock','#bdPages','#bdMobileView','#bdProps','.bd-task-actions','#bdMobileToolsMenu','#bdMoreMenu','#bdShapeMenu'];
            const animations=new Set(ids.flatMap(q=>[...document.querySelectorAll(q)].flatMap(e=>e.getAnimations({subtree:true}))));
            await Promise.all([...animations].filter(a=>Number.isFinite(a.effect?.getComputedTiming().endTime)).map(a=>a.finished.catch(()=>{})));
        });
        const prepareViewport=async(width,height)=>{
            await page.setViewportSize({width,height});
            // ResizeObserver updates logical viewport + camera asynchronously.
            // Create the world-space fixture only after both agree.
            await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
            await page.waitForFunction(({width,height})=>innerWidth===width&&innerHeight===height&&window.mobileQa.viewportReady(),{width,height});
            await page.evaluate(()=>window.mobileQa.select());
            await page.locator('.bd-task-actions:not([hidden]) [data-action=sketch]').waitFor({state:'visible'});
            await settlePanels();
            await page.locator('.bd-task-actions:not([hidden]) [data-action=sketch]').waitFor({state:'visible'});
        };
        const toolbarButtons=['select','pen','marker','eraser','line','point','bdShapesBtn','text','pan','bdMobileAll'];
        // The genuine rendered buttons, selected native tool, and actual
        // moving ::before highlight must agree, not simply have a .on class.
        const assertHighlight=async(expectedTool,expectedKey,label)=>{
            await page.waitForFunction(t=>window.mobileQa.currentTool()===t,expectedTool);
            await settlePanels();
            const state=await page.evaluate(()=>{
                const dock=document.querySelector('#bdTools'),r=dock.getBoundingClientRect(),style=getComputedStyle(dock),pseudo=getComputedStyle(dock,'::before');
                const buttons=[...dock.children].filter(e=>e.matches('button')&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).display!=='none')
                    .map(e=>({key:e.dataset.tool||e.id,on:e.classList.contains('on'),pressed:e.getAttribute('aria-pressed'),rect:e.getBoundingClientRect().toJSON()}))
                    .sort((a,b)=>a.rect.left-b.rect.left);
                const matrix=new DOMMatrix(pseudo.transform==='none'?'matrix(1,0,0,1,0,0)':pseudo.transform);
                return {tool:window.mobileQa.currentTool(),buttons,index:Number(dock.style.getPropertyValue('--bd-mobile-current')),
                    highlight:{x:r.left+parseFloat(style.borderLeftWidth)+parseFloat(pseudo.left)+matrix.m41,y:r.top+parseFloat(style.borderTopWidth)+parseFloat(pseudo.top)+matrix.m42,width:parseFloat(pseudo.width),height:parseFloat(pseudo.height),opacity:Number(pseudo.opacity)}};
            });
            assert.equal(state.tool,expectedTool,label+' native tool');
            assert.deepEqual(state.buttons.filter(b=>b.on).map(b=>b.key),[expectedKey],label+' exactly one visible active button');
            const active=state.buttons.find(b=>b.key===expectedKey);
            assert.ok(active,label+' active button not visible');
            assert.equal(state.index,state.buttons.findIndex(b=>b.key===expectedKey),label+' active index must equal visual position');
            assert.ok(state.highlight.opacity>.95,label+' invisible active highlight');
            assert.ok(Math.abs(state.highlight.x-active.rect.x)<1.6&&Math.abs(state.highlight.y-active.rect.y)<1.6&&Math.abs(state.highlight.width-active.rect.width)<1.6&&Math.abs(state.highlight.height-active.rect.height)<1.6,label+' highlight must cover active button: '+JSON.stringify(state));
            if(expectedKey!=='bdMobileAll')assert.equal(active.pressed,'true',label+' ARIA pressed mismatch');
        };
        for(const [width,height] of [[320,830],[390,830],[430,830],[844,390]]){
            await prepareViewport(width,height);
            const layout=await page.evaluate(()=>{
                const el=id=>document.getElementById(id), dims=id=>[el(id).clientWidth,el(id).scrollWidth];
                const bounds=e=>e.getBoundingClientRect().toJSON(), rect=id=>bounds(el(id));
                const pane=document.querySelector('.bd-task-actions:not([hidden])');
                const barGroups=[...el('bdBar').querySelectorAll('.bd-left>.bd-grp,.bd-boards,.bd-right>.bd-grp')]
                    .filter(e=>e.getBoundingClientRect().width>0).map(bounds).sort((a,b)=>a.left-b.left);
                const tools=el('bdTools'), visibleTools=[...tools.children].filter(e=>e.matches('button')&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).display!=='none')
                    .map(e=>({key:e.dataset.tool||e.id,rect:bounds(e),aria:e.getAttribute('aria-label')}));
                return {bar:dims('bdBar'),dock:dims('bdDock'),toolScroll:dims('bdTools'),top:barGroups,stage:rect('bdStage'),tools:rect('bdTools'),visibleTools,
                    rail:[rect('bdPages'),rect('bdMobileView')],task:bounds(pane),buttons:[...pane.querySelectorAll('button')].map(bounds)};
            });
            const label=width+'×'+height;
            const inBounds=(r,b)=>r.left>=b.left-.5&&r.right<=b.right+.5&&r.top>=b.top-.5&&r.bottom<=b.bottom+.5;
            assert.deepEqual(layout.bar,[width,width],label+' header overflow');
            assert.equal(layout.dock[0],layout.dock[1],label+' toolbar scroll');
            assert.equal(layout.toolScroll[0],layout.toolScroll[1],label+' actual toolbar scroll');
            const left=layout.tools.left-layout.stage.left, right=layout.stage.right-layout.tools.right;
            if(width<height)assert.ok(left>=6-.5&&left<=12+.5&&right>=6-.5&&right<=12+.5,label+' toolbar must extend from margin to margin: '+JSON.stringify({left,right}));
            else assert.ok(Math.abs(left-right)<2&&layout.tools.width>=300&&layout.tools.width<=540,label+' landscape toolbar must be centered and reasonably compact: '+JSON.stringify({left,right,width:layout.tools.width}));
            const toolRects=layout.visibleTools.slice().sort((a,b)=>a.rect.left-b.rect.left);
            assert.deepEqual(toolRects.map(b=>b.key),toolbarButtons,label+' all 10 visible tools in order');
            assert.equal(new Set(toolRects.map(b=>Math.round(b.rect.top))).size,1,label+' tool buttons in one row');
            assert.ok(toolRects.every(b=>inBounds(b.rect,layout.tools)&&b.rect.width>=20&&b.rect.height>=20&&b.aria),label+' accessible tool hit targets');
            assert.ok(toolRects.slice(1).every((b,i)=>b.rect.left>=toolRects[i].rect.right-.5),label+' overlapping tool buttons');
            for(let j=1;j<layout.top.length;j++)
                assert.ok(layout.top[j].left-layout.top[j-1].right>=5,label+' cramped top group '+j);
            assert.ok(layout.stage.bottom-layout.tools.bottom>=6,label+' toolbar must be separated from bottom edge');
            assert.ok(layout.tools.top-layout.task.bottom>=7,label+' task and tool frames touch');
            assert.ok(layout.task.top-Math.max(...layout.rail.map(r=>r.bottom))>=7,label+' task and view/page frames touch');
            assert.ok(layout.rail[1].left-layout.rail[0].right>=7,label+' view and page frames touch');
            assert.ok([layout.tools,layout.task,...layout.rail].every(r=>inBounds(r,layout.stage)),label+' panels outside canvas');
            assert.equal(new Set(layout.buttons.map(b=>Math.round(b.top))).size,1,label+' task actions must remain one row');
            assert.ok(layout.buttons.every(b=>inBounds(b,layout.task)),label+' task button overflow');
            // Select each tool through the real touch toolbar at this viewport.
            for(const tool of ['select','pen','marker','eraser','line','point','text','pan']){
                await page.locator('#bdTools [data-tool="'+tool+'"]').tap();
                await assertHighlight(tool,tool,label+' '+tool);
            }
            await page.locator('#bdShapesBtn').tap();
            await page.locator('#bdShapeMenu').waitFor({state:'visible'});
            await page.locator('#bdShapeMenu [data-tool2="circle"]').tap();
            await assertHighlight('circle','bdShapesBtn',label+' shapes');
            await page.locator('#bdMobileAll').tap();
            await page.locator('#bdMobileToolsMenu').waitFor({state:'visible'});
            await page.locator('#bdMobileToolsMenu [data-mobile-source="tool:laser"]').tap();
            await assertHighlight('laser','bdMobileAll',label+' more');
        }
        await prepareViewport(390,830);
        // Record actual animation events emitted by the rendered elements,
        // including menu close and the properties panel, which used to disappear.
        const motionLog=await page.evaluate(()=>{
            window.mobileMotionEvents=[];
            ['animationstart','transitionrun'].forEach(type=>document.addEventListener(type,e=>{
                const t=e.target;if(t instanceof Element&&t.id)
                    window.mobileMotionEvents.push({target:t.id,type,name:e.animationName||e.propertyName,pseudo:e.pseudoElement||''});
            },true));
            return window.mobileMotionEvents;
        });
        assert.deepEqual(motionLog,[]);
        const mark=()=>page.evaluate(()=>window.mobileMotionEvents.length);
        const motionSince=(after,target,names=[])=>page.waitForFunction(({after,target,names})=>
            window.mobileMotionEvents.slice(after).some(x=>x.target===target&&(!names.length||names.includes(x.name))),
            {after,target,names},{timeout:1800});
        await page.locator('.bd-task-actions:not([hidden]) [data-action=sketch]').tap();
        await page.locator('#bdMobileRotate').waitFor({state:'visible'});
        if(!(await page.evaluate(()=>window.mobileQa.inspect().ms)))await page.locator('#bdMobileMeasure').tap();
        const initial=await page.evaluate(()=>window.mobileQa.inspect());
        assert.equal(initial.buffered,true);assert.equal(initial.desync,false);assert.equal(initial.alpha,255);assert.deepEqual(initial.values,Array(12).fill('14'));
        await page.locator('#bdMobileRotate').tap();
        const rotated=await page.evaluate(()=>window.mobileQa.inspect());assert.notEqual(rotated.yaw,initial.yaw);assert.deepEqual(rotated.values,initial.values);
        await page.locator('#bdUndo').tap();await page.waitForFunction(y=>window.mobileQa.inspect().yaw===y,initial.yaw);
        let before=await mark();
        await page.locator('#bdMobileAll').tap();
        await page.locator('#bdMobileToolsMenu').waitFor({state:'visible'});
        await motionSince(before,'bdMobileToolsMenu',['bdOpen','opacity','scale','translate']);
        assert.equal(await page.locator('#bdMobileToolsMenu').evaluate(e=>e.scrollWidth-e.clientWidth),0);
        await settlePanels();
        before=await mark();
        await page.locator('#bdMobileToolsMenu [data-mobile-source="tool:laser"]').tap();
        await motionSince(before,'bdMobileToolsMenu',['opacity','display','scale','translate','bdOpen']);
        await motionSince(before,'bdTools',['transform']);
        await assertHighlight('laser','bdMobileAll','390×830 more motion');
        await page.locator('#bdMore').tap();await page.locator('[data-mobile-source="bdSearchBtn"]').tap();await page.locator('#bdSearch').waitFor({state:'visible'});
        await page.locator('#bdSearchClose').tap();
        await page.locator('#bdTools [data-tool=pen]').tap();
        await settlePanels();
        before=await mark();
        await page.locator('#bdMobileProps').tap();
        await page.locator('#bdProps').waitFor({state:'visible'});
        await motionSince(before,'bdProps');
        await settlePanels();
        const propsGap=await page.evaluate(()=>document.querySelector('#bdMobileView').getBoundingClientRect().top-document.querySelector('#bdProps').getBoundingClientRect().bottom);
        assert.ok(propsGap>=7,'properties frame must not touch view frame');
        before=await mark();
        await page.locator('#bdMobileProps').tap();
        await motionSince(before,'bdProps');
        await page.locator('#bdProps').waitFor({state:'hidden'});
        await settlePanels();
        const nativeStyle=()=>page.locator('#bdTools').evaluate(e=>{
            const b=getComputedStyle(e.querySelector('[data-tool=pen]')), p=getComputedStyle(e,'::before'), g=getComputedStyle(e);
            return {button:[b.color,b.backgroundColor,b.borderRadius,b.getPropertyValue('corner-shape'),b.transition],highlight:[p.backgroundColor,p.boxShadow,p.borderRadius,p.getPropertyValue('corner-shape'),p.transition],panel:[g.backgroundColor,g.border,g.borderRadius,g.getPropertyValue('corner-shape')]};
        });
        const mobileStyle=await nativeStyle();
        await page.setViewportSize({width:1280,height:830});
        await page.waitForFunction(()=>getComputedStyle(document.querySelector('#bdDock')).flexDirection==='column');
        await settlePanels();
        const desktopStyle=await nativeStyle();
        if(await page.evaluate(()=>CSS.supports('corner-shape:squircle')))assert.deepEqual(desktopStyle,mobileStyle,'Native controls, shadow and animation parameters must match at desktop and phone widths');
        else {
            // Older WebViews use the modern PC radius as a fallback. Only radii may differ.
            for(const v of [desktopStyle,mobileStyle]){v.button.splice(2,2);v.highlight.splice(2,2);v.panel.splice(2,2);}
            assert.deepEqual(desktopStyle,mobileStyle);
        }
        assert.deepEqual(errors.filter(e=>e!=='firebase is not defined'),[]);
        console.log('Mobile board: 320/390/430 and 844×390, near-edge toolbar with ten native controls, precise highlights, separated panels, actual open/close/selection animations, exact 3D, undo, search, buffered frames passed');
    }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
