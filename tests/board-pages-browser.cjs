// CHROMIUM_PATH=/usr/bin/chromium node tests/board-pages-browser.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
    try {
        for (const touch of [false,true]) {
            const page = await browser.newPage({viewport:touch ? {width:340,height:840} : {width:1180,height:840},
                hasTouch:touch, colorScheme:touch?'light':'dark', reducedMotion:'no-preference'});
            const errors = [];
            page.setDefaultTimeout(7500);
            page.on('pageerror', e => { if (!e.message.includes('firebase is not defined')) errors.push(e.message); });
            await page.addInitScript(()=>localStorage.setItem('mf-consent','no'));
            await page.route('**/*', route => {
                const u = new URL(route.request().url()), file = path.join(__dirname,'..',u.pathname);
                if (u.host === 'private.invalid' || u.href.includes('mathjax')) errors.push(u.href);
                if (u.host !== 'mathframe.test' || !fs.statSync(file,{throwIfNoEntry:false})?.isFile()) return route.abort();
                if (u.pathname !== '/assets/js/board.js') return route.fulfill({ path:file });
                const body = fs.readFileSync(file, 'utf8')
                    .replace('function renderPageCanvas(pid) {','function renderPageCanvas(pid) { throw Error("Full PDF render");')
                    .replace('    const sharedId = (params.get', [
                        '    window.sheetsTest = {ready:()=>cacheKey && !previewPending,',
                        '      state:()=>JSON.stringify([curPage,items,pages,view,sel]),',
                        '      setup:(s,d)=>{pages=s;items=d;pageBar();render();},',
                        '      zoom:z=>{uiZ=z;document.documentElement.style.setProperty("--bdz",z);resize();},goPage};',
                        '    const sharedId = (params.get'
                    ].join('\n'));
                return route.fulfill({contentType:'application/javascript',body});
            });
            await page.goto('https://mathframe.test/pages/board.html');
            await page.waitForFunction(()=>window.sheetsTest?.ready());
            await page.evaluate(touch=>{
                document.documentElement.classList.toggle('light',touch);
                const sheets = Array.from({length:80},(_,i)=>({id:'p'+(i+1),name:''}));
                sheets[0].name='Треугольник'; sheets[1].name='Буквы и формулы';
                sheets[2].name='Иллюстрация к задаче с очень длинным названием';
                const cv=document.createElement('canvas'), c=cv.getContext('2d');
                c.fillStyle='#ff0000'; c.fillRect(0,0,cv.width,cv.height);
                const scene = [
                    {id:'a',t:'poly',p:[0,0,130,0,50,-85],cl:true,w:5,c:'ink'},
                    {id:'b',pg:'p2',t:'text',x:200,y:15,s:44,w:0,c:'ink',text:'F = $ma$'},
                    {id:'c',pg:'p3',t:'img',x:-10,y:-25,w:70,h:50,src:cv.toDataURL()},
                    {id:'d',pg:'p4',t:'line',x1:-4,y1:27,x2:200,y2:130,w:10,c:'ink',hid:true},
                    {id:'e',pg:'p5',t:'circle',nc:true,x1:-10,y1:22,x2:90,y2:22,w:8,c:'#3e8bff'},
                    {id:'h',pg:'p5',t:'line',x1:-90,y1:22,x2:70,y2:22,w:12,c:'contrast'},
                    {id:'i',pg:'p5',t:'line',x1:-10,y1:-58,x2:-10,y2:102,w:12,c:'contrast'},
                    {id:'f',pg:'p6',t:'img',x:2,y:4,w:100,h:60,src:'https://private.invalid/image'},
                    {id:'g',pg:'p79',t:'arrow',x1:14,y1:5,x2:90,y2:30,w:4,c:'contrast'}
                ];
                sheetsTest.setup(sheets,scene);
            },touch);
            const menu = page.locator('#bdPageMenu'), anchor = page.locator('#bdPageLbl');
            const activate = el=>touch ? el.tap() : el.click();
            const checkBounds = () => menu.evaluate(el=>{
                const r=el.getBoundingClientRect(), l=el.querySelector('ul');
                return r.left>=0 && r.right<=innerWidth && r.top>=0 && r.bottom<=bdPageLbl.getBoundingClientRect().top &&
                    l.scrollWidth<=l.clientWidth+1 && el.scrollHeight<=el.clientHeight+1;
            });
            const state = ()=>page.evaluate(()=>sheetsTest.state());
            const before = await state();
            await activate(anchor);
            await menu.locator('[data-pid=p2] canvas').waitFor();
            await menu.locator('[data-pid=p5] canvas').waitFor();
            await menu.evaluate(el=>Promise.allSettled(el.getAnimations({subtree:true}).map(a=>a.finished)));
            if(process.env.SHEET_SHOTS) await menu.screenshot({path:process.env.SHEET_SHOTS+'/pages-'+touch+'.png'});
            assert.ok(await checkBounds());
            assert.equal(await state(),before);
            assert.ok(await menu.locator('canvas').count()<13);
            const counts = await menu.evaluate(el=>Array.from(el.querySelectorAll('canvas')).slice(0,5).map(cv=>{
                const d=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
                let count=0;
                for(let i=4;i<d.length;i+=4) if (d[i]!==d[0] || d[i+1]!==d[1] || d[i+2]!==d[2]) count++;
                return count;
            }));
            assert.ok(counts[0]>50 && counts[1]>50 && counts[2]>500 && counts[3]===0 && counts[4]>50,counts);
            assert.ok(await menu.locator('[data-pid=p2] canvas').evaluate(cv=>{
                const d=cv.getContext('2d').getImageData(cv.width-5,0,5,cv.height).data;
                return d.every((v,i)=>v===d[i%4]);
            }), 'The last letter should fit inside the thumbnail after loading fonts');
            assert.ok(await menu.locator('[data-pid=p5] canvas').evaluate(cv=>{
                const g=cv.getContext('2d'), x=cv.width/2, y=cv.height/2;
                return Math.abs(g.getImageData(x,y,1,1).data[0]-g.getImageData(x+12,y,1,1).data[0])<10;
            }), 'Contrast ink should stay continuous across another stroke');
            await activate(menu.locator('[data-pid=p3] canvas'));
            assert.equal(JSON.parse(await state())[0],'p3');
            await menu.locator('canvas').first().waitFor({state:'detached'});
            await page.evaluate(()=>sheetsTest.goPage('p79'));
            await anchor.press('Enter');
            await menu.locator('[aria-current=page] canvas').waitFor();
            assert.ok(await menu.locator('[aria-current=page]').evaluate(el=>document.activeElement===el && el.closest('li').dataset.pid==='p79'));
            await page.keyboard.press('Escape');
            assert.ok(await anchor.evaluate(el=>document.activeElement===el));
            await page.evaluate(()=>sheetsTest.zoom(1.3));
            for (const mode of ['mf-no-motion','mf-perf','reduce']) {
                if (mode==='reduce') await page.emulateMedia({reducedMotion:'reduce'});
                else await page.evaluate(mode=>document.documentElement.classList.add(mode),mode);
                await activate(anchor);
                const cv=menu.locator('[aria-current=page] canvas');
                await cv.waitFor();
                assert.equal(await cv.evaluate(el=>el.width),mode==='mf-perf'?80:160);
                assert.equal(await menu.evaluate(el=>el.getAnimations({subtree:true}).length),0);
                assert.ok(await checkBounds());
                await activate(anchor);
                await page.evaluate(mode=>document.documentElement.classList.remove(mode),mode);
            }
            assert.deepEqual(errors,[]);
            await page.close();
            console.log('Sheet previews passed:',touch?'touch, light':'mouse, dark');
        }
    } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
