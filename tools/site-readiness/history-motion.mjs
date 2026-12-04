import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const from = process.env.MFA_BROWSER_HOME
    ? createRequire(path.join(process.env.MFA_BROWSER_HOME, 'package.json'))
    : createRequire(import.meta.url);
const { default: chromium } = await import(pathToFileURL(from.resolve('@sparticuz/chromium')));
const { default: puppeteer } = await import(pathToFileURL(from.resolve('puppeteer-core')));
const repo = fileURLToPath(new URL('../..', import.meta.url));
const types = { html:'text/html; charset=utf-8', js:'text/javascript; charset=utf-8', css:'text/css',json:'application/json', svg:'image/svg+xml', png:'image/png',woff2:'font/woff2' };
const rewrite = {'/':'/pages/home.html','/mini-services/':'/pages/mini-services.html','/playground/':'/pages/playground.html' };
const local = createServer(async (req,res)=>{
    let pathname = new URL(req.url,'http://127.0.0.1').pathname;
    if(!process.env.MFA_HISTORY_FULL_PAGE && rewrite[pathname]){
        // Real documents with the production navigation code/styles. No unrelated
        // media/SDKs that could block load or make browser history tests flaky.
        res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(`<!doctype html><html lang="ru"><head>
<meta name="viewport" content="width=device-width, initial-scale=1"><title>MathFrame history fixture</title><link rel="stylesheet" href="/assets/css/common.css">
<script>var PAGE_ROOT='/';try{const key='mf-veil',v=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key);if(v&&performance.getEntriesByType('navigation')[0]?.type==='navigate'){window.__mfVeil=v;document.documentElement.classList.add('mf-veil-on');}}catch{}</script>
<script defer src="/assets/js/common.js"></script></head><body><div id="app-header"></div>
<main style="min-height:2100px"><h1>Проверка навигации MathFrame</h1></main><div id="app-footer"></div></body></html>`);
        return;
    }
    pathname = rewrite[pathname] || pathname;
    if(pathname==='/assets/js/auth.js') {
        res.writeHead(200,{'Content-Type':'text/javascript'}).end('/* Guest account fixture; no Firebase. */'); return;
    }
    if(pathname.startsWith('/api/')) {
        res.writeHead(200,{'Content-Type':'application/json'}).end('{}'); return;
    }
    try {
        let body=await readFile(path.join(repo,pathname));
        if(process.env.MFA_HISTORY_FULL_PAGE && pathname.endsWith('.html')) {
            body=body.toString().replace(/<script\b[^>]*src="https:\/\/[^"]*"[^>]*>\s*<\/script>/g,'');
        }
        res.writeHead(200,{'Content-Type':types[path.extname(pathname).slice(1)]||'application/octet-stream'}).end(body);
    } catch { res.writeHead(404).end(''); }
});
const external=createServer((req,res)=>res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Other origin fixture</title><p>Other origin fixture</p>'));
const listen = s => new Promise(ok=>s.listen(0,'127.0.0.1',()=>ok('http://127.0.0.1:'+s.address().port)));
const base = await listen(local), other = await listen(external);
// A real local HTTP navigation is needed for BFCache: abort nonlocal dependencies, not documents.
const system=process.env.MFA_CHROMIUM_BINARY;
const args=system?['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']:
    chromium.args.filter(a=>a!=='--disable-back-forward-cache');
if(process.env.MFA_HISTORY_COLD)args.push('--disable-back-forward-cache');
const b=await puppeteer.launch({args,headless:system?true:'shell',executablePath:system||await chromium.executablePath()});
const pause=n=>new Promise(r=>setTimeout(r,n));
const note=(...a)=>{if(process.env.MFA_HISTORY_DEBUG)console.error(...a);};
const navPath=p=>new URL(p.url()).pathname;

async function fresh({motion='no-preference', viewport='desktop', noActivation=false}={}) {
    const c=await b.createBrowserContext(), p=await c.newPage();
    await p.setViewport(viewport==='mobile'?{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:1}:{width:1366,height:900});
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:motion}]);
    const d=await p.createCDPSession(); await d.send('Network.enable'); await d.send('Page.enable');
    d.on('Page.backForwardCacheNotUsed',e=>note('BFCache reason',e.notRestoredExplanations));
    await d.send('Network.setBlockedURLs',{urls:['https://*','http://fonts.*']});
    await p.evaluateOnNewDocument(noActivation=>{
        try { localStorage.setItem('mf-consent','no'); } catch {}
        if(noActivation)try { Object.defineProperty(window,'navigation',{value:undefined}); } catch {}
        const trace=window.mfaMotionTrace={shows:[],events:[]};
        addEventListener('pageshow',e=>trace.shows.push({persisted:e.persisted,type:window.navigation?.activation?.navigationType || performance.getEntriesByType('navigation')[0]?.type,scroll:scrollY}));
        const step=n=>{
            if(n.nodeType!==1)return;
            if(n.matches('.mf-veil-in,.mf-veil-out'))trace.events.push({kind:n.classList.contains('mf-veil-history')?'history':n.classList.contains('mf-veil-in')?'normal-in':'normal-out'});
        };
        new MutationObserver(list=>{for(const r of list)for(const n of r.addedNodes)step(n);}).observe(document,{subtree:true,childList:true});
    },noActivation);
    return {c,p};
}
const trace=(p)=>p.evaluate(()=>window.mfaMotionTrace);
const count=(t,kind)=>t.events.filter(x=>x.kind===kind).length;
const header= '#app-header nav a[href="/mini-services/"]';
const reached=async(p,path)=>{
    try {
        await p.waitForFunction(path=>location.pathname===path&&!!window.mfaMotionTrace?.shows.length,{timeout:10000},path);
    } catch (e) {
        note('Target not reached:',path,p.url(),await p.evaluate(()=>({url:location.href,ready:document.readyState,trace:window.mfaMotionTrace,pending:sessionStorage.getItem('mf-veil'),leaving:document.documentElement.classList.contains('mf-veil-leaving')})));
        throw e;
    }
};
async function followHomeMini(p, viewport) {
    if(viewport==='mobile') {
        await p.tap('#nav-toggle');
        await p.waitForFunction(sel=>{
            const e=document.querySelector(sel);
            if(!e)return false;
            const r=e.getBoundingClientRect();
            const top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
            return r.width>0&&r.height>0&&e.contains(top);
        },{timeout:10000},header);
        await p.tap(header);
    } else await p.click(header);
    await reached(p,'/mini-services/');
}
async function runHistory(opts={}) {
    const {p,c}=await fresh(opts);
    const shouldAnimate=!opts.noActivation && opts.motion!=='reduce';
    note('opening', opts, base);
    await p.goto(base+'/',{waitUntil:'domcontentloaded',timeout:12000});
    note('home ready',p.url(),await p.evaluate(()=>[document.title,document.body?.innerText.slice(0,100),!!document.querySelector('#app-header'),window.mfaMotionTrace?.shows]));
    await p.waitForSelector('#app-nav',{timeout:10000});
    await p.evaluate(()=>{window.mfaPageToken='home-instance';scrollTo(0,760);});
    await pause(120);
    const beforeScroll=await p.evaluate(()=>scrollY);
    assert(beforeScroll>500);
    await followHomeMini(p,opts.viewport);
    note('anchor completed');
    assert.equal(count(await trace(p),'normal-in'),opts.motion==='reduce'?0:1,'normal anchor reveal');
    assert.equal(count(await trace(p),'history'),0,'click not counted as history');
    await pause(800);
    await p.evaluate(()=>{window.mfaPageToken='mini-instance';scrollTo(0,220);});
    await pause(120);
    const miniScroll=await p.evaluate(()=>scrollY);
    await p.goBack({waitUntil:'domcontentloaded',timeout:12000});
    note('back completed');
    await reached(p,'/');
    const back=await trace(p);
    assert.equal(count(back,'history'),shouldAnimate?1:0,'one Back animation only');
    const backScroll=await p.evaluate(()=>scrollY);
    assert.equal(backScroll,beforeScroll,'Back keeps native scroll position');
    if(back.shows.at(-1).persisted) assert.equal(await p.evaluate(()=>window.mfaPageToken),'home-instance','BFCache DOM retained');
    await p.goForward({waitUntil:'domcontentloaded',timeout:12000});
    note('forward completed');
    await reached(p,'/mini-services/');
    const forward=await trace(p);
    assert.equal(count(forward,'history'),shouldAnimate?1:0,'one Forward animation only');
    assert.equal(await p.evaluate(()=>scrollY),miniScroll,'Forward keeps native scroll position');
    if(forward.shows.at(-1).persisted) assert.equal(await p.evaluate(()=>window.mfaPageToken),'mini-instance','BFCache DOM retained');
    await pause(750);
    assert.equal(await p.$('.mf-veil'),null,'no stale overlay');

    // Same-document hash history and reload are not page transitions.
    const historyCount=count(await trace(p),'history');
    await p.evaluate(()=>{location.hash='basic';});
    await p.evaluate(()=>{location.hash='geo';});
    if(new URL(p.url()).hash==='#geo')await p.goBack({waitUntil:'domcontentloaded'});
    assert.equal(navPath(p),'/mini-services/');
    assert.equal(count(await trace(p),'history'),historyCount,'hash history stays unchanged');
    await p.reload({waitUntil:'domcontentloaded',timeout:12000});
    assert.equal(count(await trace(p),'history'),0,'reload stays instant');

    // Back from a different origin should not paint a MathFrame overlay.
    await p.goto(other+'/',{waitUntil:'domcontentloaded',timeout:12000});
    await p.goBack({waitUntil:'domcontentloaded',timeout:12000});
    await reached(p,'/mini-services/');
    assert.equal(count(await trace(p),'history'),0,'cross-origin history stays instant');
    console.log(JSON.stringify({profile:opts.viewport||'desktop', motion:opts.motion||'default', supported:!opts.noActivation, cold:!!process.env.MFA_HISTORY_COLD, back:back.shows.at(-1),forward:forward.shows.at(-1), historyCounts:[count(back,'history'),count(forward,'history')],backScroll,miniScroll}));
    await c.close();
}
async function interruptedHistory() {
    const {c,p}=await fresh();
    await p.goto(base+'/',{waitUntil:'domcontentloaded',timeout:12000});
    await followHomeMini(p,'desktop');
    await pause(760);
    const originalLength=await p.evaluate(()=>history.length);
    await p.click('#app-header nav a[href="/playground/"]');
    await p.waitForSelector('.mf-veil-out');
    await p.goBack({waitUntil:'domcontentloaded',timeout:12000});
    await reached(p,'/');
    await pause(1400); // exceeds the original link navigation timer
    assert.equal(navPath(p),'/','Back must not be overwritten by previous link timer');
    assert.equal(await p.evaluate(()=>history.length),originalLength);
    assert.equal(await p.evaluate(()=>sessionStorage.getItem('mf-veil')),null);
    const seen=await trace(p);
    assert.equal(count(seen,'history'),1);
    console.log(JSON.stringify({interrupted:true,after:navPath(p),length:originalLength,persisted:seen.shows.at(-1).persisted}));
    await c.close();
}

async function cachedBranchFixture() {
    // When the available headless shell disables BFCache at the browser delegate,
    // exercise the persisted event branch explicitly without claiming a real hit.
    const {c,p}=await fresh();
    await p.goto(base+'/',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#app-nav');
    await p.evaluate(()=>scrollTo({top:480,behavior:'instant'}));
    await pause(120);
    const r=await p.evaluate(()=>{
        Object.defineProperty(window,'navigation',{value:{activation:{
            navigationType:'traverse',from:{url:location.origin+'/mini-services/'},entry:{url:location.href}
        }}});
        window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
        const stale=document.createElement('div');stale.className='mf-veil mf-veil-out';
        document.documentElement.append(stale);
        document.documentElement.classList.add('mf-veil-leaving');
        window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
        return {oldRemoved:!stale.isConnected,incoming:document.querySelectorAll('.mf-veil-history').length,y:scrollY};
    });
    assert.deepEqual(r,{oldRemoved:true,incoming:1,y:480});
    await pause(760);
    assert.equal(await p.$('.mf-veil'),null);
    console.log(JSON.stringify({persistedBranchSimulation:true,...r}));
    await c.close();
}

try{
    if(process.env.MFA_HISTORY_BRANCH_ONLY) await cachedBranchFixture();
    else await runHistory(process.env.MFA_HISTORY_MOBILE_ONLY?{viewport:'mobile'}:{});
    if(!process.env.MFA_HISTORY_COLD && !process.env.MFA_HISTORY_QUICK && !process.env.MFA_HISTORY_BRANCH_ONLY && !process.env.MFA_HISTORY_MOBILE_ONLY){
        await runHistory({viewport:'mobile'});
        await runHistory({motion:'reduce'});
        await runHistory({noActivation:true});
        await interruptedHistory();
        await cachedBranchFixture();
    }
}finally{
    await b.close();
    local.close();
    external.close();
}
