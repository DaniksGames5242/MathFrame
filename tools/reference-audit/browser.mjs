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
let viewerStarted=false;
const go=async id=>{
 const before=requests.length;
 if(viewerStarted&&!failApi){
   await page.evaluate(id=>{location.hash=id;},id);
 }else{
   await page.goto(origin+'/spravochnik/?b='+requests.length+'#'+id,{waitUntil:'domcontentloaded',timeout:25000});
   viewerStarted=true;
 }
 await page.waitForFunction(t=>document.querySelector('#sprTitle')?.textContent===t,{timeout:25000},byId.get(id).title);
 return requests.slice(before);
};
const results=[];
function record(label){results.push(label);console.log('PASS '+label);}
const expectNoQuiz=async()=>{
   assert.equal(await page.evaluate(()=>!!document.querySelector(
     '#sprTask, .spr-task-check-btn, .spr-task-input, #sprDescription details summary')
     || /Проверь себя|Практическое задание/i.test(document.getElementById('sprDescription').innerText)),false);
 };
const demoText=()=>page.$eval('#sprDemo output',e=>e.textContent);
try{
 if(!process.argv.includes('--cases-only')){
 const calls=await go('krugovaya-diagramma-shkola');
 assert.equal(await title(),'Круговая диаграмма');
 assert.ok(calls.some(x=>x==='/api/seo/?kind=topics'));
 assert.ok(calls.some(x=>x.includes('&id=krugovaya-diagramma-shkola')));
 assert.ok(!calls.includes('/data/topics/config.json'));
 record('production-style index and lazy detail; 17 MB fallback not fetched');
 await wait(()=>!!document.querySelector('#sprDemo input[type=range]'));
 await page.$eval('#sprDemo input[type=range]',e=>{e.value='40';e.dispatchEvent(new Event('input',{bubbles:true}));});
 assert.match(await page.$eval('#sprDemo output',e=>e.textContent),/144°/);
 await expectNoQuiz();
 record('sector demonstrates 40% = 144° without a quiz');
 await go('shkolnye-tablitsy-dannyh');
 await wait(()=>!!document.querySelector('#sprDescription table'));
 await expectNoQuiz();
 await page.select('#sprDemo select','c1');
 assert.match(await page.$eval('#sprDemo output',e=>e.textContent),/4 \+ 9 = 13/);
 assert.deepEqual(await page.$$eval('#sprDemo td[data-highlighted]',cells=>cells.map(c=>c.textContent)),['4','9']);
 await page.select('#sprDemo select','d1');
 assert.match(await page.$eval('#sprDemo output',e=>e.textContent),/5 \+ 9 = 14/);
 record('table highlights a column or row and recalculates the total');
 const setRange=async n=>page.$eval('#sprDemo input[type=range]',(e,v)=>{
   e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));
 },n);
 await go('lineynaya-diagramma-shkola');
 const line=()=>page.$eval('#sprDemo polyline',e=>e.getAttribute('points'));
 const oldLine=await line();
 await setRange(6);
 assert.match(await demoText(),/-2°C.*\+4°C/);
 assert.notEqual(await line(),oldLine);
 record('line graph moves its noon measurement and reverses the two changes');
 await go('chestnaya-shkala-diagrammy');
 const heights=()=>page.$$eval('#sprDemo svg rect',e=>e.map(n=>Number(n.getAttribute('height'))));
 const oldHeights=await heights();
 assert.equal(Math.round(oldHeights[1]/oldHeights[0]*100),102);
 await page.select('#sprDemo select','96');
 const newHeights=await heights();
 assert.equal(newHeights[1]/newHeights[0],2);
 assert.match(await demoText(),/разница всегда 2.*2 и 4/i);
 record('truncating the axis changes the bar ratio, not the underlying difference');
 await go('vliyaniye-vybrosa-na-srednee');
 await setRange(14);
 assert.match(await demoText(),/= 12 мин.*Медиана: 12 мин/);
 await setRange(70);
 assert.match(await demoText(),/= 23,2 мин.*Медиана: 12 мин/);
 record('a large outlier moves the mean while the median remains fixed');
 await go('schyot-ishodov-dlya-dvuh-kubikov');
 assert.equal((await page.$$('#sprDemo td[data-highlighted]')).length,6);
 assert.match(await demoText(),/Сумма 7: 6 из 36/);
 for(const n of [2,12]){
   await setRange(n);
   assert.equal((await page.$$('#sprDemo td[data-highlighted]')).length,1);
   assert.match(await demoText(),new RegExp('Сумма '+n+': 1 из 36'));
 }
 record('dice table highlights six pairs for 7 and one pair at each extreme');
 await go('derevo-veroyatnostey-shkola');
 const branchTexts=()=>page.$$eval('#sprDemo svg [data-second]',nodes=>nodes.map(e=>e.textContent));
 const leafTexts=()=>page.$$eval('#sprDemo svg [data-leaf]',nodes=>nodes.map(e=>e.textContent.split(': ')[1]));
 for(const [mode,branches,leaves] of [
   ['yes',['2/3','1/3','2/3','1/3'],['4/9','2/9','2/9','1/9']],
   ['no',['1/2','1/2','1','0'],['1/3','1/3','1/3','0']]
 ]){
   await page.select('#sprDemo select',mode);
   assert.deepEqual(await branchTexts(),branches);
   assert.deepEqual(await leafTexts(),leaves);
   assert.ok((await demoText()).includes('= '+leaves[0]));
 }
 await expectNoQuiz();
 record('both probability trees display four correct branch weights and leaf probabilities');
 await go('arifmeticheskiy-quadratic-root');
 await wait(()=>/неотрицател/.test(document.getElementById('sprDescription').innerText));
 await expectNoQuiz();
 await go('slozhenie-i-vychitanie-kvadratnyh-korney');
 await wait(()=>/Разбор примера/.test(document.getElementById('sprDescription').innerText));
 await expectNoQuiz();
 record('radical articles retain their worked examples without self-check blocks');
 const exampleId='graph-function-kvadratnogo-kornya';
 await go(exampleId);
 await wait(()=>document.querySelector('#sprExampleFrame')?.classList.contains('loaded'));
 const frame=await (await page.$('#sprExampleFrame')).contentFrame();
 await frame.waitForSelector('canvas',{timeout:12000});
 record('new graph opens as a GMS canvas in the reference viewer');
 const scatterId='diagramma-rasseivaniya-shkola';
 await page.evaluate(id=>{location.hash=id;},scatterId);
 await page.waitForFunction(()=>document.querySelector('#sprTitle')?.textContent==='Диаграмма рассеивания',{timeout:16000});
 await wait(()=>!!document.querySelector('#sprDemo:not([hidden]) select'));
 await page.$eval('#sprClassFilter',e=>{e.value='8';e.dispatchEvent(new Event('change',{bubbles:true}));});
 assert.ok(await page.$('li[data-id="'+scatterId+'"]'),'scatter missing from grade 8 navigation');
 for(const [mode,ys,expected] of [
   ['up',[2,3,5,7,9],/положительная/],
   ['down',[9,7,5,3,2],/отрицательная/],
   ['mixed',[5,2,9,3,7],/не описывает/]
 ]){
   await page.select('#sprDemo select',mode);
   assert.deepEqual(await page.$$eval('#sprDemo svg [data-pair]',points=>points.map(e=>e.dataset.pair)),ys.map((n,i)=>(i+1)+','+n));
   assert.match(await demoText(),expected);
 }
 await page.$eval('#sprClassFilter',e=>{e.value='all';e.dispatchEvent(new Event('change',{bubbles:true}));});
 await expectNoQuiz();
 record('scatter plot preserves the values but changes all observation pairs and the interpretation');
 }
 const verifySharedGrade=async (id,grades,excluded)=>{
   const topicSelector='li[data-id="'+id+'"]';
   const searchResult=()=>page.$$eval('#sprSearchList button',nodes=>nodes.map(x=>x.querySelector('span')?.textContent));
   const find=async value=>page.$eval('#sprSearchInput',(node,value)=>{
      node.value=value; node.dispatchEvent(new Event('input',{bubbles:true}));
   },value);
   const setGrade=async grade=>page.select('#sprClassFilter',grade);
   const t=byId.get(id);
   await go(id); await setGrade('all');
   await page.evaluate(()=>{for(const selector of ['#sprOptDescription','#sprOptFuzzy','#sprOptKeywords']) {const x=document.querySelector(selector);if(x)x.checked=false;}});
   await find(t.title);
   await page.waitForFunction(title=>Array.from(document.querySelectorAll('#sprSearchList button span')).some(e=>e.textContent===title),{timeout:25000},t.title);
   for(const grade of grades){
     await setGrade(grade);
     assert.equal((await page.$$(topicSelector)).length,1,id+' grade '+grade+' should use one article');
     assert.equal((await searchResult()).filter(x=>x===t.title).length,1,id+' grade '+grade+' in search');
   }
   await setGrade(excluded);
   assert.equal((await page.$$(topicSelector)).length,0,id+' should not appear in grade '+excluded);
   assert.ok(!(await searchResult()).includes(t.title),id+' unexpectedly appears in search in grade '+excluded);
   await setGrade('all'); await find('');
 };
 if(!process.argv.includes('--cases-only')){
   await verifySharedGrade('krugovaya-diagramma-shkola',['6','7','8','9','11'],'5');
   await verifySharedGrade('uslovnaya-probability',['8','10'],'6');
   await verifySharedGrade('formula-bernulli',['9','10','11'],'6');
   record('shared topics preserve one canonical URL across grades in navigation and search');
 }
 const batchPath=process.env.MF_REFERENCE_BATCH;
 if(batchPath){
   const batch=JSON.parse(fs.readFileSync(batchPath,'utf8'));
   if(process.argv.includes('--cases-only')){
     const first=Object.keys(batch.demos||{})[0]||Object.keys(batch.gms||{})[0];
     assert.ok(first,'cases-only needs an actionable case');
     await go(first);
   }
   for(const [id, route] of Object.entries(batch.sharedGrades||{})){
     await verifySharedGrade(id,route.grades,route.excluded);
     record('canonical grade navigation and search: '+id);
   }
   const outcomes={gms:{},demo:{}};
   async function visit(id){
     const t=byId.get(id);assert.ok(t,id);
     await page.evaluate(id=>{location.hash=id;},id);
     await page.waitForFunction(x=>document.querySelector('#sprTitle')?.textContent===x,{timeout:16000},t.title);
     return t;
   }
   for(const [id,d] of Object.entries(batch.demos||{})){
     const t=await visit(id);
     assert.equal(t.class,d.grade,id+' grade metadata');
     await wait(()=>!!document.querySelector('#sprDemo:not([hidden]) select'));
     await page.$eval('#sprClassFilter',(e,grade)=>{
       e.value=grade;e.dispatchEvent(new Event('change',{bubbles:true}));
     },d.grade);
     assert.ok(await page.$('li[data-id="'+id+'"]'),id+' missing from grade '+d.grade+' navigation');
     for(const [value,expected,count] of d.checks){
       await page.select('#sprDemo select',value);
       assert.match(await demoText(),new RegExp(expected,'i'),id);
       assert.equal((await page.$$('#sprDemo svg [data-vertex]')).length,count,id+' geometry');
     }
     await expectNoQuiz();
     outcomes.demo[id]='Chromium: '+d.checks.map(([v,e,n])=>v+' → '+e+'; '+n+' vertices drawn').join(' | ');
     record('graph model and grade filter: '+id);
   }
   if(Object.keys(batch.demos||{}).length)await page.$eval('#sprClassFilter',e=>{
     e.value='all';e.dispatchEvent(new Event('change',{bubbles:true}));
   });
   const sceneFailures=[];
   for(const [id,c] of Object.entries(batch.gms||{})){
     let f;
     try {
     const t=await visit(id);
     assert.ok(t.example,id+' missing GMS');
     if(c.excludeGrade){
       assert.ok(![t.class,...(t.additionalGrades||[])].includes(c.excludeGrade),id+' unexpectedly retains grade metadata');
       await page.$eval('#sprClassFilter',(e,grade)=>{
         e.value=grade;e.dispatchEvent(new Event('change',{bubbles:true}));
       },c.excludeGrade);
       assert.equal(await page.$('li[data-id="'+id+'"]'),null,id+' unexpectedly remains in grade navigation');
     }
     if(c.grade){
       assert.ok([t.class,...(t.additionalGrades||[])].includes(c.grade), id+' missing grade metadata for '+c.grade);
       await page.$eval('#sprClassFilter',(e,grade)=>{
         e.value=grade;e.dispatchEvent(new Event('change',{bubbles:true}));
       },c.grade);
       assert.ok(await page.$('li[data-id="'+id+'"]'),id+' missing from grade navigation');
     }
     await page.waitForFunction(x=>document.querySelector('#sprExampleFrame.loaded')?.title===x,{timeout:18000},t.title);
     f=await (await page.$('#sprExampleFrame')).contentFrame();
     await f.waitForFunction(()=>document.getElementById('infoText')?.textContent.length>0,{timeout:8000});
     const checkVisual=async stage=>{
       const checks=(c.visual||[]).filter(x=>x.stage===stage);
       for(const entry of checks) {
         await f.waitForFunction(({color,present})=>{
           const canvas=window.__gc2D_canvas;
           if(!canvas)return false;
           const ctx=canvas.getContext('2d',{willReadFrequently:true});
           if(!ctx)return false;
           const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
           const [r,g,b]=color;
           let matches=0;
           for(let j=0;j<pixels.length;j+=4){
             if(Math.abs(pixels[j]-r)<=2&&Math.abs(pixels[j+1]-g)<=2&&Math.abs(pixels[j+2]-b)<=2&&pixels[j+3]>245)matches++;
           }
           return present?matches>4:matches===0;
         },{timeout:5000,polling:150},entry);
         record('canvas color ' + entry.color.join(',') + ' ' + (entry.present?'present ':'absent ') + id + ' stage ' + stage);
       }
     };
     const initial=await f.$eval('#infoText',e=>e.textContent);
     await checkVisual('initial');
     for(let step=0;step<c.actions.length;step++){
       const a=c.actions[step];
       if(a.kind==='button'){
         await f.evaluate(label=>{
           const button=Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()===label);
           if(!button)throw Error('Missing button '+label);
           button.click();
         },a.label);
       } else if(a.kind==='drag'){
         await f.evaluate(async ({from,to,field})=>{
           const canvas=window.__gc2D_canvas;
           if(!canvas)throw Error('Missing 2D canvas for drag');
           const rect=canvas.getBoundingClientRect(),scale=Math.min(rect.width/field[0],rect.height/field[1]);
           const send=(type,[x,y],buttons)=>canvas.dispatchEvent(new MouseEvent(type,{
             bubbles:true,cancelable:true,button:0,buttons,
             clientX:rect.left+rect.width/2+x*scale,clientY:rect.top+rect.height/2-y*scale
           }));
           send('mousedown',from,1);
           for(let i=1;i<=8;i++){
             send('mousemove',from.map((x,j)=>x+(to[j]-x)*i/8),1);
             await new Promise(resolve=>requestAnimationFrame(resolve));
           }
           await new Promise(resolve=>setTimeout(resolve,220));
           send('mouseup',to,0);
         },a);
       } else await f.evaluate(a=>{
         const input=a.kind==='select'
           ? document.querySelectorAll('select')[a.index||0]
           : document.querySelectorAll('input[type=range]')[a.index||0];
         if(!input)throw Error('Missing control '+JSON.stringify(a));
         const option=a.kind==='select'&&a.label?Array.from(input.options).find(o=>o.textContent.trim()===a.label):null;
         if(a.label&&!option)throw Error('Missing option '+a.label);
         input.value=option?option.value:String(a.value);
         input.dispatchEvent(new Event(a.kind==='select'?'change':'input',{bubbles:true}));
       },a);
       if(c.checkpoints?.[step]){
         await f.waitForFunction(re=>new RegExp(re,'i').test(
           (document.getElementById('infoText')?.textContent||'').replace(/\s+/g,' ')
         ),{timeout:5000},c.checkpoints[step]);
       }
       await checkVisual(step);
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
 if(!process.argv.includes('--cases-only')){
 failApi=true;
 const localCalls=await go('stolbchataya-diagramma-shkola');
 assert.ok(localCalls.includes('/data/topics/config.json'));
 assert.ok(localCalls.includes('/data/topics/teaching.json'));
 for(const [n,words] of [[4,'на 2 человека меньше'],[6,'поровну участников'],[10,'на 4 человека больше']]){
   await page.$eval('#sprDemo input[type=range]',(e,n)=>{e.value=String(n);e.dispatchEvent(new Event('input',{bubbles:true}));},n);
   assert.match(await page.$eval('#sprDemo output',e=>e.textContent),new RegExp('группа Б: '+n+'.*'+words));
   const width=await page.$$eval('#sprDemo .spr-demo-bars > div > div',bars=>parseFloat(bars[1].style.inlineSize));
   assert.ok(Math.abs(width-100*n/12)<0.001,'bar length matches the recorded value');
 }
 await expectNoQuiz();
 await verifySharedGrade('stolbchataya-diagramma-shkola',['3','4','7','8','9','11'],'2');
 record('static fallback preserves new topics, experiments and shared grade navigation');
 }
 assert.equal(exceptions.filter(x=>!/firebase is not defined/i.test(x)).length,0,exceptions.join('\n'));
 if(mobile)assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'page should fit mobile viewport');
 console.log(JSON.stringify({mobile,passed:results.length}));
} finally {await browser.close();}
