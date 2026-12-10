import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const resolve = createRequire(process.env.MFA_BROWSER_HOME ? path.join(process.env.MFA_BROWSER_HOME,'package.json') : import.meta.url).resolve;
const { default: chromium } = await import(pathToFileURL(resolve('@sparticuz/chromium')));
const { default: puppeteer } = await import(pathToFileURL(resolve('puppeteer-core')));
const repo = fileURLToPath(new URL('../..',import.meta.url));
const root = 'http://mathframe-portable.test';
const scratch = await fs.mkdtemp(path.join(os.tmpdir(),'mfa-portable-'));
const browser = await puppeteer.launch({ args:chromium.args, executablePath:await chromium.executablePath(), headless:'shell' });
const mime = { html:'text/html; charset=utf-8',js:'application/javascript',mjs:'application/javascript',css:'text/css',json:'application/json',svg:'image/svg+xml',webp:'image/webp',png:'image/png' };
let remoteBackend = [];
const errors=[];
async function tab(nativeMode = false) {
    const context=await browser.createBrowserContext(), p=await context.newPage();
    await p.setViewport({width:1366,height:900});
    await p.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
    p.on('pageerror',e=>errors.push(e.message));
    await p.evaluateOnNewDocument((native)=>{
        if (native) window.MF_DESKTOP = true;
        try { localStorage.setItem('mf-consent','no'); } catch {}
    }, nativeMode);
    await p.setRequestInterception(true);
    p.on('request', async r=>{
        const u=new URL(r.url());
        if (u.protocol==='blob:'||u.protocol==='data:')return r.continue();
        if (u.origin!==root) {
            if (/googleapis\.com|firebaseio\.com|firebaseapp\.com|firestore/.test(u.hostname)) remoteBackend.push(u.hostname);
            const c=process.env.MFA_CDN_FIXTURES;
            if (c) try {
                const f=createHash('sha256').update(r.url()).digest('hex');
                return r.respond({status:200,contentType:mime[path.extname(u.pathname).slice(1)]||'application/octet-stream',body:await fs.readFile(path.join(c,f))});
            } catch {}
            return r.abort();
        }
        let q=u.pathname;
        if(q==='/board/')q='/pages/board.html';
        if(q==='/api/config'||q==='/api/config/')return r.respond({status:200,contentType:'application/json',body:'{}'});
        // Fixed guest boundary: no authenticated session, no Firebase writes, no analytics.
        if(q==='/assets/js/auth.js')return r.respond({status:200,contentType:'application/javascript',body:'/* No authenticated web account in this fixture. */'});
        if(r.method()!=='GET')return r.abort();
        try{return r.respond({status:200,contentType:mime[path.extname(q).slice(1)]||'application/octet-stream',body:await fs.readFile(path.join(repo,q))});}
        catch{return r.respond({status:404,body:'not found'});}
    });
    await p.goto(root+'/board/',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('#bdTools [data-tool=pen]');
    await p.waitForFunction(()=>localStorage.getItem('mf-board-cur'));
    return p;
}
async function state(p){
    return p.evaluate(async ()=>{
        const id=JSON.parse(localStorage.getItem('mf-board-cur'));
        const list=JSON.parse(localStorage.getItem('mf-boards'));
        const data=await new Promise((ok,err)=>{const a=indexedDB.open('mf-board',1);a.onerror=err;a.onsuccess=()=>{const r=a.result.transaction('boards').objectStore('boards').get(id);r.onsuccess=()=>ok(r.result);r.onerror=err;};});
        return {id,list,data};
    });
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function bounds(p){return p.$('#bdCanvas').then(e=>e.boundingBox());}
async function drawLine(p, settle = true){
    await p.click('#bdTools [data-tool=line]');
    const r=await bounds(p);
    await p.mouse.move(r.x+r.width*.43,r.y+r.height*.46);
    await p.mouse.down();
    await p.mouse.move(r.x+r.width*.6,r.y+r.height*.51,{steps:10});
    await p.mouse.up();
    if (settle) await wait(340);
}
try {
    if (process.env.MFA_TEST_NATIVE_FLUSH === '1') {
        const native = await tab(true);
        await drawLine(native, false);
        assert.equal(await native.evaluate(() => window.MFBoardFlushForUpdate()), true);
        assert.deepEqual((await state(native)).data.items.map(o=>o.t), ['line']);
        await drawLine(native, false);
        const attempted = await native.evaluate(async () => {
            const original = IDBObjectStore.prototype.put;
            IDBObjectStore.prototype.put = function () { throw new DOMException('test write refused','QuotaExceededError'); };
            try { return await window.MFBoardFlushForUpdate(); }
            finally { IDBObjectStore.prototype.put = original; }
        });
        assert.equal(attempted, false);
        await wait(380);
        assert.deepEqual((await state(native)).data.items.map(o=>o.t), ['line','line']);
        console.log('PASS native update flush persists current canvas and a failed checkpoint leaves normal autosave alive');
        await native.browserContext().close();
    }
    const source=await tab();
    await drawLine(source);
    assert.deepEqual((await state(source)).data.items.map(o=>o.t),['line']);
    await source.click('#bdPageAdd');
    await source.click('#bdTools [data-tool=text]');
    const r=await bounds(source);
    await source.mouse.click(r.x+r.width*.48,r.y+r.height*.48);
    await source.waitForSelector('.bd-text');
    await source.keyboard.type('Formula: $x^2+1$');
    await source.keyboard.down('Control');
    await source.keyboard.press('Enter');
    await source.keyboard.up('Control');
    await wait(350);
    await source.click('#bdPageAdd');
    await source.click('#bdShapesBtn');
    await source.click('#bdShapeMenu [data-sid=cube]');
    await source.waitForSelector('#bdSolidOptions');
    await source.$eval('#bdSolidOptions input[name=a]', el=>{el.value='3.5';});
    await source.click('#bdSolidOptions button[type=submit]');
    await source.waitForSelector('#bdSolidOptions',{hidden:true});
    await wait(350);
    const original=await state(source);
    assert.deepEqual(original.data.items.map(o=>o.t),['line','text','solid']);
    assert.equal(original.data.pages.length,3);
    await source.evaluate(()=> {
        const original=URL.createObjectURL.bind(URL);
        URL.createObjectURL=b=>{ if(b.type==='application/json')window.captureBackup=b.text(); return original(b); };
        document.addEventListener('click',e=>{if(e.target instanceof HTMLAnchorElement&&e.target.download)e.preventDefault();},true);
    });
    await source.click('#bdBoards');
    await source.click('#bdBackupExport');
    await source.waitForFunction(()=>window.captureBackup || document.getElementById('bdBackupStatus').innerText.includes('не создана'));
    const raw=await source.evaluate(()=>window.captureBackup||document.getElementById('bdBackupStatus').innerText);
    const saved=JSON.parse(raw);
    assert.equal(saved.format,'mathframe-local-board');
    assert.equal(saved.version,1);
    assert.equal(saved.pages.length,3);
    assert.equal(saved.items[1].text,'Formula: $x^2+1$');
    assert.equal(saved.items[2].sx,1.75);
    assert(!Object.hasOwn(saved,'view'));
    const good=path.join(scratch,'board.mathframe-board.json'), bad=path.join(scratch,'bad.json');
    await fs.writeFile(good,raw);
    await fs.writeFile(bad,JSON.stringify({...saved, version:999}));

    const target=await tab();
    const targetInitial=await state(target);
    assert.notEqual(targetInitial.id,original.id);
    assert.equal(targetInitial.list.length,1);
    await target.click('#bdBoards');
    let f=await target.$('#bdBackupFile');
    await f.uploadFile(bad);
    await target.waitForFunction(()=>document.querySelector('#bdBackupStatus').innerText.includes('не открыта'));
    assert.equal((await state(target)).list.length,1);
    assert.equal(await target.$eval('#bdBackupSave',e=>e.hidden),true);
    f=await target.$('#bdBackupFile');
    await f.uploadFile(good);
    await target.waitForSelector('#bdBackupSave',{visible:true});
    assert.equal((await state(target)).list.length,1,'no writes during preview');
    const storedKeys = p => p.evaluate(()=>new Promise((resolve,reject)=>{
        const req=indexedDB.open('mf-board',1); req.onerror=reject; req.onsuccess=()=>{
            const rows=req.result.transaction('boards').objectStore('boards').getAllKeys();
            rows.onsuccess=()=>resolve(rows.result); rows.onerror=reject;
        };
    }));
    const keysBefore=await storedKeys(target);
    await target.evaluate(()=>{
        const real=Storage.prototype.setItem;
        Storage.prototype.setItem=function(k,v){
            if(k==='mf-boards') {Storage.prototype.setItem=real; throw new DOMException('fixture quota','QuotaExceededError');}
            return real.call(this,k,v);
        };
    });
    await target.click('#bdBackupSave');
    await target.waitForFunction(()=>document.querySelector('#bdBackupStatus').innerText.includes('не создана'));
    assert.equal((await state(target)).list.length,1);
    assert.deepEqual(await storedKeys(target),keysBefore,'failed import leaves no orphan record');
    await target.click('#bdBackupSave');
    await target.waitForFunction(()=>document.querySelector('#bdBackupStatus').innerText.startsWith('Копия «') && document.querySelector('#bdBackupStatus').innerText.includes('создана.'));
    const withCopy=await state(target);
    assert.equal(withCopy.id,targetInitial.id);
    assert.deepEqual(withCopy.data,targetInitial.data);
    assert.equal(withCopy.list.length,2);
    const copy=withCopy.list.find(x=>x.id!==targetInitial.id).id;
    const nav=target.waitForNavigation({waitUntil:'domcontentloaded'});
    await target.click('#bdLocalList [data-id="'+copy+'"] [data-act=open]');
    await nav;
    await target.waitForSelector('#bdTools [data-tool=pen]');
    let imported=await state(target);
    assert.equal(imported.id,copy);
    assert.deepEqual(imported.data.items,saved.items);
    assert.deepEqual(imported.data.pages,saved.pages);
    assert.equal(await target.$eval('#bdPageLbl',e=>e.innerText),'1 / 3');
    // Move the existing imported line with the normal selection tool (not a synthetic append).
    await target.click('#bdTools [data-tool=select]');
    const q=await bounds(target);
    await target.mouse.move(q.x+q.width/2,q.y+q.height/2);
    await target.mouse.down();
    await target.mouse.move(q.x+q.width/2+68,q.y+q.height/2+37,{steps:10});
    await target.mouse.up();
    await wait(350);
    imported=await state(target);
    assert.equal(imported.data.items[0].id,saved.items[0].id);
    assert.notEqual(imported.data.items[0].x1,saved.items[0].x1,'existing line still editable');
    assert.equal(imported.data.items.length,3);
    assert.deepEqual((await state(source)).data,original.data,'original profile unchanged');
    assert.deepEqual(remoteBackend,[],'no live Firebase requests');
    assert.deepEqual(errors,[]);
    console.log(JSON.stringify({version:saved.version,sheets:saved.pages.length,types:saved.items.map(o=>o.t),editedLine:{x1:saved.items[0].x1,newX1:imported.data.items[0].x1},formula:saved.items[1].text,cubeEdge:saved.items[2].sx*2,invalidUntouched:true,quotaRollback:true,originalUntouched:true,backendRequests:remoteBackend.length}));
} finally {
    await browser.close();
    await fs.rm(scratch,{recursive:true,force:true});
}
