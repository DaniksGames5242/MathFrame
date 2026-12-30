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
        await page.addInitScript(()=>{localStorage.setItem('mf-consent','no');localStorage.setItem('theme','dark');});
        await page.route('**/*', route => {
            const u = new URL(route.request().url()), file = path.join(__dirname,'..',u.pathname);
            if (u.host !== 'mathframe.test' || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
            if (u.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
            const body = fs.readFileSync(file, 'utf8')
                .replace('advanceHistory(key,performance.now());','advanceHistory(key,window.historyNow ?? performance.now());')
                .replace('function drawMeasureTags(c, tags, level) {',
                    'function drawMeasureTags(c, tags, level) { tagsLog.push([c===cacheCtx,level,tags.used.length]);')
                .replace('    const sharedId = (params.get', [
                    '    const tagsLog = [];',
                    '    window.motionCheck = {ready:()=>cacheKey && !previewPending,',
                    "        init() {view={x:-400,y:-300,k:1};bg='none';render();},",
                    "        ink(x,y) {return ctx.getImageData((x+400)*dpr,(y+300)*dpr,1,1).data[0]>150;},",
                    '        motion:()=>historyMotion, getImg,',
                    '        commit, doUndo, doRedo, setTool, tagsLog,moving:()=>!!measureMotion,items:()=>items};',
                    '    const sharedId = (params.get'
                ].join('\n'));
            return route.fulfill({contentType:'application/javascript',body});
        });
        await page.goto('https://mathframe.test/pages/board.html');
        await page.waitForFunction(()=>window.motionCheck?.ready());
        // Raster content must keep its decoded source through a reversal. Large
        // groups with measurements also animate in place, without a screen overlay.
        const objects = await page.evaluate(async () => {
            const {init,ink,commit,doUndo,doRedo,getImg,motion}=motionCheck;
            const tick=()=>new Promise(requestAnimationFrame);
            const seek=async t=>{
                const m=motion();
                window.historyNow=m.start+t*m.duration;
                await tick();
            };
            window.historyNow=0;
            init(); await tick();
            const tile=document.createElement('canvas'), c=tile.getContext('2d');
            c.fillStyle='white'; c.fillRect(0,0,tile.width,tile.height);
            const photo={id:'photo',t:'img',x:-120,y:-60,w:240,h:120,z:1,src:tile.toDataURL()};
            const im=getImg(photo);
            await im.decode();
            commit({add:[photo]}); await tick();
            doUndo(); await tick(); await seek(.5);
            const half=[ink(0,0),ink(110,50)];
            doRedo(); await tick(); await seek(1.1);
            const restored=[ink(0,0),ink(110,50),getImg(photo)===im];
            doUndo(); await tick(); await seek(1.1);
            // Contrast follows the animated photo, not just the board behind it.
            const stroke={id:'over',t:'line',z:2,c:'contrast',w:5,x1:-200,y1:0,x2:200,y2:0};
            await getImg(photo).decode();
            commit({add:[photo,stroke]}); await tick();
            doUndo(); await tick(); await seek(.5);
            const contrast=[ink(-45,0),ink(-45,10),ink(-120,0),ink(120,0)];
            await seek(1.1);
            document.querySelector('[data-cfg=ms]').click();
            const many=Array.from({length:150},(_,i)=>({id:'s'+i,t:'line',z:i+1,c:'ink',w:2,
                x1:-180,y1:i*3-240,x2:180,y2:i*3-240}));
            commit({add:many}); await tick();
            doUndo(); await tick(); await seek(.5);
            const group=[motion().current.length,motion().plan.top,motion().current[50].x2,
                document.querySelectorAll('[data-board-effect]').length];
            await seek(1.1);
            document.querySelector('[data-cfg=ms]').click();
            delete window.historyNow;
            return {half,restored,contrast,group};
        });
        assert.deepEqual(objects.half,[true,false]);
        assert.deepEqual(objects.restored,[true,true,true]);
        assert.deepEqual(objects.contrast,[false,true,true,false]);
        assert.deepEqual(objects.group,[150,false,0,0]);
        await page.waitForFunction(()=>!motionCheck.moving());
        // Freeze only the board history clock. CSS, layout and the actual canvas frame still run.
        const frames = await page.evaluate(async () => {
            const {init,ink,commit,doUndo,doRedo,items,motion} = motionCheck;
            const tick = ()=>new Promise(requestAnimationFrame);
            const sample = (...xy)=>xy.map(([x,y])=>ink(x,y));
            async function seek(t) {
                const m = motion();
                window.historyNow = m.start+t*m.duration;
                await tick();
            }
            window.historyNow=0;
            init(); await tick();
            const line = {id:'a',t:'line',c:'contrast',w:5,x1:-120,y1:0,x2:120,y2:0,z:1};
            const moved = {...line,y1:-90,y2:-90};
            const pen = {id:'b',t:'pen',c:'contrast',w:6,v:3,pr:[.5,.5,.5,.5],p:[0,80,10,80,100,80,100,180],z:2};
            const out = {};
            commit({add:[line]}); await tick();
            doUndo(); await tick(); await seek(.5);
            out.line = sample([-60,0],[60,0]);
            out.countAfterUndo = items().length;
            out.pulse = bdUndo.getAnimations({subtree:true}).some(a=>a.id==='bd-undo');
            out.layers = document.querySelectorAll('[data-board-effect]').length;
            doRedo(); await tick();
            out.reverse = [motion().position,...sample([-60,0],[60,0])];
            out.countAfterRedo = items().length;
            await seek(1.1);
            out.final = sample([-60,0],[60,0]);
            commit({mod:[[line,moved]]}); await tick();
            doUndo(); await tick(); await seek(.5);
            out.move = sample([0,-90],[0,-45],[0,0]);
            out.data = items()[0].y1;
            await seek(1.1);
            commit({add:[pen]}); await tick();
            doUndo(); await tick(); await seek(.5);
            out.stroke = sample([85,80],[100,110],[0,0]);
            await seek(1.1);
            const poly = {t:'poly',id:'p',c:'ink',w:4,z:3,p:[0,50,100,50,100,150,0,150],cl:true};
            const pts = [0,1,2,3].map(i=>({id:'v'+i,t:'point',z:4+i,x:poly.p[2*i],y:poly.p[2*i+1],w:4,c:'ink'}));
            commit({add:[poly,...pts]}); await tick();
            doUndo(); await tick(); await seek(.375);
            out.poly = sample([50,50],[100,110],[15,150],[0,125]);
            out.dots = motion().current.slice(1).map(it=>it.id);
            await seek(1.1);
            out.done = !motion();
            // Long strokes used to switch to a stale rectangular snapshot.
            const p=[], pr=[];
            for (let i=0;i<=6000;i++) {p.push(-200+i/15,110); pr.push(.6);}
            const long={...pen,id:'long',v:2,p,pr};
            commit({add:[long]}); await tick();
            doUndo(); await tick(); await seek(.5);
            out.long=[...sample([-125,110],[135,110],[0,0]),motion().current[0].p.at(-2)];
            out.longLayers=document.querySelectorAll('[data-board-effect]').length;
            doRedo(); await tick(); await seek(.5);
            out.reversedStroke=sample([90,110],[190,110]);
            await seek(1.1);
            commit({del:[long]}); await tick(); await seek(.5);
            out.deletion=[motion().kind,...sample([-120,110],[130,110])];
            await seek(1.1);
            const wide = {...line,id:'wide',x1:-60000,x2:30000,y1:130,y2:130};
            commit({add:[wide]}); await tick();
            doUndo(); await tick(); await seek(.5);
            out.wide=sample([-195,130],[460,130]);
            await seek(1.1);
            // Change the ink on the object, without capturing the underlying board.
            commit({mod:[[line,{...line,c:'#abcd12'}]]}); await tick();
            doUndo(); await tick();
            await seek(.5);
            out.change = [motion().current.length,document.querySelectorAll('[data-board-effect]').length];
            doUndo(); await tick(); doRedo(); await tick();
            out.pending = !!motion();
            delete window.historyNow;
            return out;
        });
        assert.deepEqual(frames.line,[true,false]);
        assert.equal(frames.countAfterUndo,0);
        assert.equal(frames.countAfterRedo,1);
        assert.equal(frames.layers,0);
        assert.equal(frames.pulse,true);
        assert.deepEqual(frames.reverse,[.5,true,false]);
        assert.deepEqual(frames.final,[true,true]);
        assert.deepEqual(frames.move,[false,true,false]);
        assert.equal(frames.data,0);
        assert.deepEqual(frames.stroke,[true,false,true]);
        assert.deepEqual(frames.poly,[true,true,false,false]);
        assert.deepEqual(frames.dots,['v0','v1','v2']);
        assert.equal(frames.done,true);
        assert.equal(frames.pending,false);
        assert.deepEqual(frames.change,[2,0]);
        assert.deepEqual(frames.long.slice(0,3),[true,false,true]);
        assert.ok(Math.abs(frames.long[3])<.001);
        assert.equal(frames.longLayers,0);
        assert.deepEqual(frames.reversedStroke,[true,false]);
        assert.deepEqual(frames.deletion,['remove',true,false]);
        assert.deepEqual(frames.wide,[true,false]);
        // A foreground item must still hide a moving line halfway through undo.
        const layerPixels = await page.evaluate(async () => {
            const {ink,commit,doUndo,motion,items,setTool} = motionCheck;
            const tick = ()=>new Promise(requestAnimationFrame);
            setTool('select');
            const line=items()[0], moved={...line,y1:-90,y2:-90};
            const bar = {...line,id:'cover',z:9,x1:0,x2:0,y1:-130,y2:20,c:'#101010',w:16};
            window.historyNow=0;
            commit({add:[bar]}); await tick();
            commit({mod:[[line,moved]]}); await tick();
            doUndo(); await tick();
            window.historyNow = motion().duration/2;
            await tick();
            return [ink(0,-45),ink(50,-45),ink(50,0)];
        });
        assert.deepEqual(layerPixels,[false,true,false]);
        // Start input while the clock is frozen. The real endpoint must be visible immediately.
        const canvas = await page.locator('#bdCanvas').boundingBox();
        await page.mouse.click(canvas.x+260,canvas.y+230);
        const interrupted = await page.evaluate(async () => {
            const {ink,motion,doUndo} = motionCheck;
            await new Promise(requestAnimationFrame);
            const state = [!!motion(),ink(50,-45),ink(50,0)];
            delete window.historyNow;
            doUndo(); // remove the cover for the distance-label checks
            return state;
        });
        assert.deepEqual(interrupted,[false,false,true]);
        await page.waitForFunction(()=>!motionCheck.motion());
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
                return !!motionCheck.motion() || document.querySelector('[data-board-effect]') !== null ||
                    bdUndo.getAnimations({subtree:true}).some(a=>a.id==='bd-undo') || bdRedo.getAnimations({subtree:true}).some(a=>a.id==='bd-redo');
            });
            assert.equal(shown,false);
            await page.evaluate(mode=>document.documentElement.classList.remove(mode),mode);
        }
        assert.deepEqual(errors,[]);
        console.log('Board history effects, moving labels, pressed buttons and reduced motion passed.');
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
