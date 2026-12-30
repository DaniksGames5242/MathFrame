// CHROMIUM_PATH=/usr/bin/chromium node tests/board-instruments-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const hook = `
    window.instrumentState = () => {
        const rect = canvas.getBoundingClientRect();
        const pos = (x,y) => {
            const p=toScreen(x,y);
            return [rect.left+p.x*rect.width/W,rect.top+p.y*rect.height/H];
        };
        return {
            zooming:!!zoomMotion, items, tool, view, ruler:inst.ruler, prot:inst.prot, compass,
            origin:pos(0,0), rulerXY:pos(inst.ruler.x,inst.ruler.y), protXY:pos(inst.prot.x,inst.prot.y),
            arc:items.some(it=>it.t==='arc') ? frameOf(items.find(it=>it.t==='arc')) : null,
            zoom:rect.width/W, activePointers:pointers.size
        };
    };
`;
const near=(x,y,tol=.5)=>assert.ok(Math.abs(x-y)<tol, x+' != '+y);
const point=(p,x,y)=>[p[0]+x,p[1]+y];
const ray=(p,r,a)=>point(p,r*Math.cos(a),r*Math.sin(a));

(async()=>{
    const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        for (const mobile of [false,true]) {
            const errors=[];
            const page=await browser.newPage({
                viewport:mobile?{width:390,height:844}:{width:1216,height:840},
                isMobile:mobile,hasTouch:mobile,colorScheme:mobile?'light':'dark'
            });
            page.setDefaultTimeout(12000);
            page.on('pageerror',err=>{ if (err.message!=='firebase is not defined') errors.push(err.message); });
            await page.addInitScript(()=>{
                localStorage.setItem('mf-consent','no');
                localStorage.setItem('mf-board-cfg',JSON.stringify({snap:false}));
            });
            await page.route('**/*',route=>{
                const u=new URL(route.request().url());
                if (u.host!=='mathframe.test') return route.abort();
                const file=path.join(__dirname,'..',u.pathname);
                if (u.pathname==='/assets/js/board.js') {
                    const body=fs.readFileSync(file,'utf8').replace('    const sharedId = (params.get',hook+'    const sharedId = (params.get');
                    return route.fulfill({contentType:'application/javascript',body});
                }
                return fs.statSync(file,{throwIfNoEntry:false})?.isFile()?route.fulfill({path:file}):route.abort();
            });
            await page.goto('https://mathframe.test/pages/board.html');
            await page.waitForFunction(()=>window.instrumentState && document.querySelector('#bdCanvas').width>300);
            const state=()=>page.evaluate(()=>window.instrumentState());
            const cd=mobile && await page.context().newCDPSession(page);
            const touch=(type,p)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1]}]:[]});
            const drag=async(a,b)=>{
                if (mobile) {
                    await touch('touchStart',a); await touch('touchMove',b); await touch('touchEnd');
                } else {
                    await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move(...b,{steps:5}); await page.mouse.up();
                }
            };
            const click=p=>mobile?page.touchscreen.tap(...p):page.mouse.click(...p);
            const btn=async sel=>{
                const button=page.locator(sel);
                if (!mobile) return button.click();
                // На телефоне отрезок и линейка находятся на разных концах
                // прокручиваемой панели. Проверяем стабильность уже после прокрутки.
                await button.scrollIntoViewIfNeeded();
                await button.tap();
            };
            const tool=async name=>{
                await btn('[data-tool="'+name+'"]');
                await page.waitForFunction(t=>window.instrumentState().tool===t,name);
            };
            const toggle=async name=>{
                const menu=page.locator('#bdInstrMenu');
                await btn('#bdInstr');
                await menu.waitFor({state:'visible'});
                await btn('[data-inst="'+name+'"]');
                await menu.waitFor({state:'hidden'});
            };
            await tool('pen');
            await toggle('ruler');
            let {ruler:r,rulerXY:q,zoom}=await state();
            near(zoom,1,.01);
            assert.ok(q[0]>13 && q[0]+r.len+14<page.viewportSize().width);
            await drag(point(q,30,4),point(q,170,-65));
            const pen=(await state()).items.at(-1);
            assert.equal(pen.t,'pen');
            for (let i=1;i<pen.p.length;i+=2) near(pen.p[i],r.y,.01);
            near(pen.p.at(-2),r.x+170,1.1);
            await tool('line');
            await drag(point(q,36,r.wd-4),point(q,192,r.wd+47));
            const lower=(await state()).items.at(-1);
            assert.equal(lower.t,'line');
            near(lower.y1,r.y+r.wd,.01); near(lower.y2,lower.y1,.01);
            const angle=-Math.PI/12;
            const knob=point(q,r.len-10,44);
            await drag(knob,ray(q,Math.hypot(r.len-10,44),Math.atan2(44,r.len-10)+angle));
            near((await state()).ruler.a,angle,.001);
            await drag(ray(q,55,angle),point(ray(q,190,angle),0,40));
            const tilted=(await state()).items.at(-1);
            near(Math.atan2(tilted.y2-tilted.y1,tilted.x2-tilted.x1),angle,.001);
            await toggle('ruler');
            await toggle('prot');
            const {prot,protXY:c}=await state();
            const arm=prot.r+23;
            await drag(ray(c,arm,-prot.arm),ray(c,arm,-Math.PI*.75));
            near((await state()).prot.arm,Math.PI*.75,.001);
            await drag(c,point(c,-97,-74));
            const line=(await state()).items.at(-1);
            near(line.x1,prot.x,.01); near(line.y1,prot.y,.01);
            near(line.x2-line.x1,line.y2-line.y1,.01);
            await click(point(c,23-prot.r,19));
            assert.equal((await state()).prot.on,false);

            await toggle('compass');
            const {origin}=await state();
            const p=point(origin,0,45);
            if (mobile) { await click(p); await click(point(p,84,0)); }
            else await drag(p,point(p,84,0));
            const ready=(await state()).compass;
            assert.equal(ready.phase,2); near(ready.r,84,1.1);
            await drag(point(p,84,0),point(p,0,-84));
            let s=await state();
            const arc=s.items.at(-1);
            assert.equal(arc.t,'arc'); near(arc.sw,-Math.PI/2,.02);
            near(s.arc.w,84,1.1); near(s.arc.h,84,1.1);
            // The compass stays open at the same radius after each arc.
            await drag(p,point(p,-38,15));
            s=await state();
            near(s.compass.cx,ready.cx-38,1.1); near(s.compass.cy,ready.cy+15,1.1);
            near(s.compass.r,84,1.1);
            const center=point(p,-38,15);
            const h=Math.hypot(84*.78,38);
            await drag(point(center,-h,-42),point(center,-h-16,-52));
            assert.ok((await state()).compass.r>95);
            await click(point(center,105,0));
            s=await state();
            assert.equal(s.items.at(-1).t,'circle');
            assert.equal(s.activePointers,0);
            await btn('#bdUndo');
            assert.equal((await state()).items.at(-1).t,'arc');
            await page.keyboard.press('Escape');
            assert.equal((await state()).compass,null);
            if (!mobile) {
                await tool('line');
                await toggle('ruler');
                for (let i=0;i<5;i++) await btn('#bdZoomIn');
                await page.waitForFunction(()=>window.instrumentState().view.k>3 && !window.instrumentState().zooming);
                const zoomed=await state();
                assert.ok(zoomed.rulerXY[0]>=14);
                assert.ok(zoomed.rulerXY[0]+zoomed.ruler.len+14<=page.viewportSize().width);
                await drag(point(zoomed.rulerXY,55,4),point(zoomed.rulerXY,220,40));
                const measured=(await state()).items.at(-1);
                near(measured.y1,measured.y2,.001);
                near((measured.x2-measured.x1)*(await state()).view.k,165,1.1);
            }
            assert.deepEqual(errors,[]);
            await page.close();
            console.log('Board drawing instruments passed',mobile?'touch':'mouse');
        }
    } finally { await browser.close(); }
})().catch(err=>{console.error(err); process.exitCode=1;});
