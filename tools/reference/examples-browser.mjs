/* Browser smoke for the actual reference page. Run npm ci in tools/mini-services. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';

const base=path.resolve(process.env.MFA_REPO||fileURLToPath(new URL('../../',import.meta.url)));
const overlay=path.resolve(process.env.MFA_REFERENCE_OVERLAY||base);
const nodeDeps=process.env.MFA_BROWSER_DEPS||path.join(base,'tools/mini-services');
const require=createRequire(path.join(nodeDeps,'package.json'));
const load=async name=>(await import(pathToFileURL(require.resolve(name)).href)).default;
const chromium=await load('@sparticuz/chromium');
const puppeteer=await load('puppeteer-core');
const full=JSON.parse(fs.readFileSync(path.join(base,'data/topics/config.json'),'utf8'));
const byId=new Map(full.map(x=>[x.id,x]));
const ids=['slozhenie-naturalnyh-chisel','vpisannaya-circle','radikalnaya-plane-dvuh-sfer'];
for(const id of ids)assert.ok(byId.get(id)?.example,id);
const topics=[
  ...ids.map(id=>({...byId.get(id),parent:undefined})),
  {id:'proof-fixture',type:'proof',title:'Тест шагов доказательства',description:'<p>Первый шаг.</p><p>Второй шаг.</p>',example:'data/examples/nevozmozhnost-kornya-chetnoy-power-iz-otritsatelnogo-numbers.gms'},
  {id:'transient',type:'topic',title:'Проверка повтора',description:'<p>Описание.</p>',example:'data/examples/axiom.gms'},
  {id:'bad-compile',type:'topic',title:'Неверный исходник',description:'<p>Описание.</p>',example:'data/examples/test-bad-fixture.gms'},
  {id:'no-scene',type:'topic',title:'Тема без рисунка',description:'<p>Описание.</p>'},
];
const origin='http://127.0.0.1:8814';
const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:'shell'});
const page=await browser.newPage();
const failErrors=[];
page.on('pageerror',error=>{if(!error.message.includes('firebase is not defined'))failErrors.push(error.message);});
let failThree=false, transientFailures=0;
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.woff2':'font/woff2'};
await page.setViewport({width:1280,height:900});
await page.setRequestInterception(true);
page.on('request',async request=>{
  const url=new URL(request.url());
  if(url.protocol==='data:'||url.protocol==='blob:')return request.continue();
  if(url.origin!==origin)return request.abort();
  let pathname=url.pathname;
  function respond(body,contentType='text/plain',status=200){return request.respond({body,contentType,status});}
  if(pathname==='/spravochnik/')pathname='/pages/spravochnik.html';
  if(pathname==='/api/topics'||pathname==='/api/topics/'||pathname==='/api/seo/') {
    const id=url.searchParams.get('id'), t=id&&topics.find(x=>x.id===id);
    if(id)return t?respond(JSON.stringify({id,description:t.description}),'application/json'):respond('not found','text/plain',404);
    return respond(JSON.stringify(topics.map(({description,...rest})=>rest)),'application/json');
  }
  if(pathname==='/data/topics/config.json')return respond(JSON.stringify(topics),'application/json');
  if(pathname==='/data/examples/axiom.gms'&&transientFailures++===0)return respond('unavailable','text/plain',503);
  if(pathname==='/data/examples/test-bad-fixture.gms')return respond('not a GMS source');
  if(failThree&&pathname==='/assets/lib/three-r128/three.min.js')return respond('unavailable','text/plain',503);
  const relative=pathname.slice(1);
  if(relative.includes('..'))return respond('not found','text/plain',404);
  const local=path.join(overlay,relative), original=path.join(base,relative);
  const target=fs.existsSync(local)?local:original;
  try {return respond(fs.readFileSync(target),mime[path.extname(target)]||'application/octet-stream');}
  catch(e){return respond('not found','text/plain',404);}
});
const limit={timeout:12000};
const frameSelector='#sprExampleFrame.loaded';
async function topic(id){await page.evaluate(id=>{location.hash=id;},id);}
async function ready(name){
  await page.waitForFunction(name=>{
    const frame=document.querySelector('#sprExampleFrame.loaded');
    return frame?.title===name;
  },limit,name);
  return (await page.$(frameSelector)).contentFrame();
}
async function error(pattern){
  await page.waitForFunction(s=>new RegExp(s,'i').test(document.querySelector('#sprExampleStatus.error')?.innerText||''),limit,pattern);
}
try {
  await page.goto(origin+'/spravochnik/#'+ids[0],{waitUntil:'domcontentloaded'});
  const two=await ready(byId.get(ids[0]).title);
  await two.waitForFunction(()=>document.getElementById('infoText')?.innerText.includes('300'),limit);
  await two.$eval('input[type=range]',field=>{field.value='150';field.dispatchEvent(new Event('input',{bubbles:true}));});
  await two.waitForFunction(()=>document.getElementById('infoText')?.innerText.includes('330'),limit);

  await topic(ids[1]);
  const draggable=await ready(byId.get(ids[1]).title);
  assert.equal(await draggable.evaluate(()=>!!window.__gc2D_canvas),true);

  await topic('proof-fixture');
  const proof=await ready('Тест шагов доказательства');
  await proof.waitForFunction(()=>window.__gcCurrentStep===1,limit);
  await page.click('.proof-nav-next');
  await proof.waitForFunction(()=>window.__gcCurrentStep===2,limit);

  await topic('transient');
  await error('HTTP 503');
  await page.click('#sprExampleStatus button');
  await ready('Проверка повтора');
  await topic('bad-compile');
  await error('ошибка компиляции');

  await topic('no-scene');
  await page.waitForFunction(()=>!document.querySelector('#sprExampleFrame'),limit);
  failThree=true;
  await topic(ids[2]);
  await error('не удалось загрузить библиотеку');
  assert.equal(await page.$eval('#sprExampleFrame',frame=>frame.hidden),true);
  failThree=false;
  await page.click('#sprExampleStatus button');
  const three=await ready(byId.get(ids[2]).title);
  assert.equal(await three.evaluate(()=>!!window.__gc3D_canvas&&THREE.REVISION==='128'),true);
  assert.deepEqual(failErrors,[]);
  console.log('OK: slider advances; old 2D and 3D initialize; proof steps synchronize; fetch and CDN failures are actionable; retry works; GMS errors remain errors.');
}finally{await browser.close();}
