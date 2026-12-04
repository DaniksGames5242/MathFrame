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
 const batchPath=process.env.MF_REFERENCE_BATCH;
 if(batchPath){
   const batch=JSON.parse(fs.readFileSync(batchPath,'utf8'));
   const outcomes={tasks:{},gms:{}};
   async function visit(id){
     const t=byId.get(id);assert.ok(t,id);
     await page.evaluate(id=>{location.hash=id;},id);
     await page.waitForFunction(x=>document.querySelector('#sprTitle')?.textContent===x,{timeout:16000},t.title);
     return t;
   }
   const feedback=()=>page.$eval('#sprTask [role=status]',e=>e.textContent);
   for(const [id,entry] of Object.entries(batch.tasks||{})){
     const t=await visit(id),q=t.task;
     assert.ok(q,id+' missing task');
     await wait(()=>!!document.querySelector('#sprTask:not([hidden]) .spr-task-check-btn'));
     if(q.type==='choice'){
       const i=entry.correct;
       assert.ok(Number.isInteger(i)&&q.options[i]?.correct,id+' wrong key');
       const bad=q.options.findIndex((x,n)=>n!==i&&!x.correct);assert.ok(bad>=0);
       await page.click('#sprTask .spr-task-option:nth-child('+(bad+1)+')');
       await page.click('#sprTask .spr-task-check-btn');
       assert.match(await feedback(),/^Неверно/,id);
       await page.click('#sprTask .spr-task-option:nth-child('+(i+1)+')');
       await page.click('#sprTask .spr-task-check-btn');
       assert.match(await feedback(),/^Верно!/,id);
     }else if(q.type==='input'){
       const which='#sprTask .spr-task-input';
       await page.$eval(which,e=>{e.value='ошибка000000';e.focus();});await page.keyboard.press('Enter');
       assert.match(await feedback(),/^Неверно/,id);
       await page.$eval(which,(e,v)=>{e.value=v;e.focus();},String(entry.answer));await page.keyboard.press('Enter');
       assert.match(await feedback(),/^Верно!/,id);
     }else throw Error('Unsupported batch task type '+q.type);
     assert.ok(await page.$('#sprTask .spr-task-explanation'),id+' no explanation rendered');
     outcomes.tasks[id]='Chromium: неверный ответ отклонён, верный принят, пояснение показано.';
     record('case completed: '+id);
   }
   const sceneFailures=[];
   for(const [id,c] of Object.entries(batch.gms||{})){
     let f;
     try {
     const t=await visit(id);
     assert.ok(t.example,id+' missing GMS');
     await page.waitForFunction(x=>document.querySelector('#sprExampleFrame.loaded')?.title===x,{timeout:18000},t.title);
     f=await (await page.$('#sprExampleFrame')).contentFrame();
     await f.waitForFunction(()=>document.getElementById('infoText')?.textContent.length>0,{timeout:8000});
     const initial=await f.$eval('#infoText',e=>e.textContent);
     for(const a of c.actions){
       await f.evaluate(a=>{
         const input=a.kind==='select'
           ? document.querySelectorAll('select')[a.index||0]
           : document.querySelectorAll('input[type=range]')[a.index||0];
         if(!input)throw Error('Missing control '+JSON.stringify(a));
         const option=a.kind==='select'&&a.label?Array.from(input.options).find(o=>o.textContent.trim()===a.label):null;
         if(a.label&&!option)throw Error('Missing option '+a.label);
         input.value=option?option.value:String(a.value);
         input.dispatchEvent(new Event(a.kind==='select'?'change':'input',{bubbles:true}));
       },a);
     }
     await f.waitForFunction((old,re)=>{
       const text=document.getElementById('infoText')?.textContent||'';
       return text!==old&&new RegExp(re,'i').test(text.replace(/\s+/g,' '));
     },{timeout:9000},initial,c.expect);
     outcomes.gms[id]='Chromium: '+c.evidence;
     record('GMS action and expected response: '+id);
     } catch (e) {
       const info=f?await f.$eval('#infoText',x=>x.textContent.slice(0,1000)).catch(()=>null):null;
       sceneFailures.push({id,message:String(e.message),info});
     }
   }
   outcomes.failures=sceneFailures;
   if(process.env.MF_REFERENCE_EVIDENCE)fs.writeFileSync(process.env.MF_REFERENCE_EVIDENCE,JSON.stringify(outcomes,null,2)+'\n');
   assert.deepEqual(sceneFailures,[]);
 }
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
