import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {fileURLToPath, pathToFileURL} from 'node:url';
import path from 'node:path';
const root=process.env.MF_REFERENCE_REPO||fileURLToPath(new URL('../../', import.meta.url));
const require=createRequire(pathToFileURL(path.join(root,'api/_topics.js')));
const dependency=process.env.MF_REFERENCE_DEPS
  ? createRequire(pathToFileURL(path.join(process.env.MF_REFERENCE_DEPS,'package.json'))) : require;
const {default:chromium}=await import(pathToFileURL(dependency.resolve('@sparticuz/chromium')));
const {default:puppeteer}=await import(pathToFileURL(dependency.resolve('puppeteer-core')));
const {list,byId}=require(path.join(root,'api/_topics.js')).load();
const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:'shell'});
const mobile=process.argv.includes('--mobile'),page=await browser.newPage(), requests=[],exceptions=[];
await page.setViewport(mobile?{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2}:{width:1366,height:900});
await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
const origin='http://reference.test';
let failApi=false;
await page.setRequestInterception(true);
page.on('pageerror',e=>exceptions.push(e.message));
page.on('request',async r=>{
  const u=r.url();
  if(u.startsWith('data:')||u.startsWith('blob:'))return r.continue();
  if(!u.startsWith(origin+'/'))return r.abort();
  const url=new URL(u);let name=url.pathname;
  requests.push(name+url.search);
  if(name==='/api/seo/'&&url.searchParams.get('kind')==='topics'){
    if(failApi)return r.respond({status:503,body:'temporarily unavailable'});
    const id=url.searchParams.get('id'),t=id&&byId.get(id);
    const body=id?(t?{id,description:t.description}:{}):list.map(({description,...x})=>x);
    return r.respond({status:id&&!t?404:200,contentType:'application/json',body:JSON.stringify(body)});
  }
  if(name==='/spravochnik/')name='/pages/spravochnik.html';
  const ext=name.split('.').pop();
  const types={html:'text/html',js:'application/javascript',mjs:'application/javascript',gms:'text/plain',json:'application/json',css:'text/css',svg:'image/svg+xml',woff2:'font/woff2'};
  try{return r.respond({status:200,contentType:types[ext]||'application/octet-stream',body:fs.readFileSync(root+name)});}
  catch(e){return r.respond({status:404,contentType:'text/plain',body:'Not found'});}
});
const wait=fn=>page.waitForFunction(fn,{timeout:15000});
const title=()=>page.$eval('#sprTitle',e=>e.textContent);
const go=async id=>{
 const before=requests.length;
 await page.goto(origin+'/spravochnik/?b='+requests.length+'#'+id,{waitUntil:'domcontentloaded',timeout:25000});
 await page.waitForFunction(t=>document.querySelector('#sprTitle')?.textContent===t,{timeout:20000},byId.get(id).title);
 return requests.slice(before);
};
const results=[];
function record(label){results.push(label);console.log('PASS '+label);}
try{
 const calls=await go('krugovaya-diagramma-shkola');
 assert.equal(await title(),'Круговая диаграмма');
 assert.ok(calls.some(x=>x==='/api/seo/?kind=topics'));
 assert.ok(calls.some(x=>x.includes('&id=krugovaya-diagramma-shkola')));
 assert.ok(!calls.includes('/data/topics/config.json'));
 record('production-style index and lazy detail; 17 MB fallback not fetched');
 await wait(()=>!!document.querySelector('#sprTask input[type=range]'));
 await page.$eval('#sprTask input[type=range]',e=>{e.value='40';e.dispatchEvent(new Event('input',{bubbles:true}));});
 assert.match(await page.$eval('#sprTask output',e=>e.textContent),/144°/);
 await page.click('#sprTask .spr-task-option:nth-child(2)');
 await page.click('#sprTask .spr-task-check-btn');
 assert.match(await page.$eval('#sprTask [role=status]',e=>e.textContent),/^Верно!/);
 record('sector responds to a changed slider and checks answer');
 await go('shkolnye-tablitsy-dannyh');
 const input='#sprTask .spr-task-input';
 await page.type(input,'11abc');await page.keyboard.press('Enter');
 assert.match(await page.$eval('#sprTask [role=status]',e=>e.textContent),/^Неверно/);
 await page.$eval(input,e=>{e.value='11';e.focus();});await page.keyboard.press('Enter');
 assert.match(await page.$eval('#sprTask [role=status]',e=>e.textContent),/^Верно!/);
 record('table with usable numeric task rejects junk and accepts full answer');
 await go('derevo-veroyatnostey-shkola');
 await page.select('#sprTask .spr-task-experiment select','yes');
 assert.match(await page.$eval('#sprTask output',e=>e.textContent),/4\/9/);
 record('probability demonstration switches to replacement');
 await go('arifmeticheskiy-quadratic-root');
 assert.match(await page.$eval('#sprDescription',e=>e.innerText),/неотрицател/);
 const d=await page.$('#sprDescription details summary');
 assert.ok(d);await d.click();
 assert.ok(await page.$eval('#sprDescription details',e=>e.open));
 record('rewritten radical article renders and reveal can be opened');
 const exampleId='graph-function-kvadratnogo-kornya';
 await go(exampleId);
 await wait(()=>document.querySelector('#sprExampleFrame')?.classList.contains('loaded'));
 const frame=await (await page.$('#sprExampleFrame')).contentFrame();
 await frame.waitForSelector('canvas',{timeout:12000});
 record('new graph opens as a GMS canvas in the reference viewer');
 failApi=true;
 const localCalls=await go('stolbchataya-diagramma-shkola');
 assert.ok(localCalls.includes('/data/topics/config.json'));
 assert.ok(localCalls.includes('/data/topics/teaching.json'));
 assert.ok(await page.$('#sprTask input[type=range]'));
 record('static fallback preserves new topics and experiments');
 assert.equal(exceptions.filter(x=>!/firebase is not defined/i.test(x)).length,0,exceptions.join('\n'));
 if(mobile)assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'page should fit mobile viewport');
 console.log(JSON.stringify({mobile,passed:results.length}));
} finally {await browser.close();}
