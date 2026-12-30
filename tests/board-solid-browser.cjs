// From the repository root with Playwright available:
// CHROMIUM_PATH=/path/to/chromium node tests/board-solid-browser.cjs
const { chromium } = require('playwright');
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,headless:true,args:['--no-sandbox']});
    try {
        for (const touch of [false,true]) {
            const viewport = touch ? {width:412,height:860} : {width:1050,height:760};
            const page = await browser.newPage({viewport,hasTouch:touch,isMobile:touch});
            const errors = []; page.on('pageerror',(e)=>errors.push(e.message));
            await page.route('**/*',async (route)=>{
                const u = new URL(route.request().url());
                if (u.host !== 'mathframe.test') return route.abort();
                const file = path.join(__dirname,'..',u.pathname);
                if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return route.fulfill({status:404,body:''});
                if (u.pathname === '/assets/js/board.js') {
                    const body = fs.readFileSync(file,'utf8').replace("    const sharedId = (params.get",
                        "    window.__solidTest = { handles, items: () => items, width: () => W };\n    const sharedId = (params.get");
                    return route.fulfill({contentType:'application/javascript',body});
                }
                return route.fulfill({path:file});
            });
            await page.goto('http://mathframe.test/pages/board.html');
            await page.waitForFunction(()=>window.__solidTest?.width()>100);
            await page.locator('#bdShapesBtn').click();
            if (touch) {
                // Start over an item inside the vertically scrolling list.
                const sections = page.locator('.bd-shelves');
                await sections.evaluate(el => Promise.all(el.closest('.bd-menu').getAnimations({subtree:true}).map(a => a.finished)));
                const r = await sections.boundingBox();
                const cdp = await page.context().newCDPSession(page);
                const swipe = (type, fraction) => cdp.send('Input.dispatchTouchEvent', {
                    type, touchPoints:type === 'touchEnd' ? [] : [{ x:r.x + r.width*fraction, y:r.y + r.height*.4 }]
                });
                await swipe('touchStart', .9);
                for (let i=1;i<=12;i++) {
                    await swipe('touchMove', .9 - i*.064);
                    await page.waitForTimeout(20);
                }
                await swipe('touchEnd');
                await page.waitForFunction(() => {
                    const el = document.querySelector('.bd-shelves');
                    return el.scrollLeft >= el.clientWidth - 1;
                }, null, {timeout:3000});
                await page.locator('[aria-controls=bdGroup2]').tap();
            }
            await page.locator('[data-sid=custom]').click();
            assert.equal(await page.locator('#bdSolidOptions [name=section]').count(),0);
            await page.locator('#bdSolidOptions button[type=submit]').click();
            await page.locator('#bdSolidOptions').waitFor({state:'detached'});
            const stage = await page.locator('#bdStage').boundingBox();
            const vertices = await page.evaluate(()=>window.__solidTest.handles().filter(h=>h.id.startsWith('v3:')));
            await page.locator('#bdSection').click();
            for (const i of [0,1,2]) {
                const h=vertices.find(p=>p.id==='v3:'+i), x=stage.x+h.x, y=stage.y+h.y;
                if (touch) await page.touchscreen.tap(x,y); else await page.mouse.click(x,y);
            }
            await page.locator('#bdSectionApply').click();
            const p = await page.evaluate(()=>window.__solidTest.handles().find((h)=>h.id==='v3:2'));
            const x = stage.x+p.x, y = stage.y+p.y;
            if (touch) await page.touchscreen.tap(x,y); else await page.mouse.click(x,y);
            const d = page.locator('#bdSolidVertex');
            await d.waitFor({state:'visible'});
            assert.equal(await d.locator('[name=vertex]').inputValue(),'2');
            assert.equal(await d.locator('[name=Y]').inputValue(),'4');
            await d.locator('[name=Z]').fill('2');
            await d.locator('[name=vertexLabel]').fill('K');
            await d.locator('button[type=submit]').click();
            await d.waitFor({state:'detached'});
            const saved = await page.evaluate(()=>window.__solidTest.items().find((i)=>i.kind==='custom'));
            assert.ok(saved.vertices3.split('\n').includes('0 4 2'));
            assert.equal(saved.lb[2],'K');
            assert.ok(Math.abs(saved.plane3[1])>0);
            assert.deepEqual(errors.filter((e)=>e!=='firebase is not defined'),[]);
            await page.close();
            console.log('Projected 3D point edit passed: '+(touch?'touch':'mouse'));
        }
    } finally { await browser.close(); }
})().catch((e)=>{console.error(e);process.exitCode=1;});
