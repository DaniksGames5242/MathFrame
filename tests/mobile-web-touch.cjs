// Run with MFA_BROWSER_PACKAGE_JSON pointing to a package.json with puppeteer-core and @sparticuz/chromium.
const assert=require('node:assert/strict');
const {view,setup}=require('./mobile-web-fixture.cjs');
const {inflateRawSync}=require('node:zlib');
async function run(){
 const {server,browser,page,url}=await setup();
 const pause=(n=100)=>new Promise(r=>setTimeout(r,n));
 const visible=s=>page.waitForSelector(s,{visible:true,timeout:8500});
 const bounds=s=>page.$eval(s,e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}});
 const t=async(s)=>{
   await page.$eval(s,el=>{const r=el.getBoundingClientRect(),h=document.querySelector('#app-header').getBoundingClientRect().bottom;
    if(!el.closest('#app-header, #sprSidebar, .modal, dialog, #ws.fs')&&(r.bottom>innerHeight-8||r.top<h+4))el.scrollIntoView({block:'center',behavior:'instant'});
   });
   await page.tap(s);
 };
 const wfc=(s,...args)=>page.waitForFunction(s,{timeout:8500},...args);
 async function go(route){
   await page.goto(url+route,{waitUntil:'domcontentloaded'});
   await wfc(()=>!!document.querySelector('#app-nav'));
   await pause(180);
 }
 const waitContent=async(sel)=>{await visible(sel);await wfc((sel)=>Number(getComputedStyle(document.querySelector(sel)).opacity)>=.98,sel);};
 const audit=[];let current='';
 page.on('pageerror',e=>audit.push({route:current,message:e.message}));
 try{
  await page.evaluateOnNewDocument(()=>{
   try{localStorage.setItem('mf-perf','on');localStorage.setItem('theme','dark');}catch{}
   const mockUser={onAuthStateChanged(callback){queueMicrotask(()=>callback(null));return ()=>{};},getRedirectResult:async()=>({user:null})};
   const auth=()=>mockUser;
   class Provider {addScope(){} setCustomParameters(){}}
   Object.assign(auth,{GoogleAuthProvider:Provider,OAuthProvider:Provider});
   const fs=()=>{const doc={exists:false,data:()=>null};const query={doc:()=>query,collection:()=>query,where:()=>query,limit:()=>query,orderBy:()=>query,
         async get(){return {...doc,docs:[]};},async set(){},onSnapshot(callback){queueMicrotask(()=>callback({...doc,docs:[]}));return ()=>{};}};
     return query;
   };
   fs.FieldValue={increment:(n)=>n,serverTimestamp:()=>0};
   window.firebase={apps:[{}],initializeApp(){},auth,storage:()=>({}),firestore:fs};
  });
  for(const [w,h] of [[320,680],[360,720],[390,844],[430,932],[844,390]].filter(([w])=>!process.env.MFA_WIDTH||String(w)===process.env.MFA_WIDTH)){
   await view(page,w,h);
   current='/mini-services/'; await go(current); await visible('#svcMobileSelect');
   assert.equal(await page.$eval('#svcGrid',el=>getComputedStyle(el).display),'none');
   let z=await bounds('#work');
   assert(z.y<Math.min(315,h*.76)&&z.w<=w,'working tool must begin on the first screen '+[w,h,z.y,z.w]);
   const key=await page.$$eval('.calc-key',xs=>xs.filter(el=>el.offsetWidth).map(el=>[el.textContent.trim(),el.dataset.k,el.dataset.key]));
   const first=key.findIndex(it=>it[0]==='2');
   assert(first>=0);
   for(const name of ['2','+','3','=']){
    const b=await page.evaluateHandle(name=>[...document.querySelectorAll('.calc-key')].find(x=>x.offsetWidth&&x.textContent.trim()===name),name);
    await b.asElement().tap(); await b.dispose(); await pause(80);
   }
   try{await wfc(()=>document.querySelector('.calc-main')?.textContent.includes('5'));}catch(e){console.error('CALC',await page.evaluate(()=>[document.querySelector('.calc-main')?.textContent,document.querySelector('#mf-consent')?.getBoundingClientRect().toJSON()]));throw e;}
   await page.select('#svcMobileSelect','calc');
   await wfc(()=>location.hash==='#calc'&&!!document.querySelector('#work .alg-answer'));
   assert.equal(await page.$eval('#svcMobileSelect',el=>el.value),'calc');
   await page.evaluate(()=>location.hash='basic');
   await wfc(()=>document.querySelector('#svcMobileSelect')?.value==='basic');
   if(w===320){
    await page.select('#svcMobileSelect','more');
    await visible('.more-toolrow');
    const cat=await page.evaluateHandle(()=>[...document.querySelectorAll('#work button')].find(x=>x.textContent.trim()==='Комбинаторика/вероятность'));
    await cat.asElement().tap();
    const pascal=await page.evaluateHandle(()=>[...document.querySelectorAll('#work button')].find(x=>x.textContent.trim()==='Треугольник Паскаля'));
    await pascal.asElement().tap();
    await visible('.pascal-wrap');
    const r=await page.$eval('.pascal-wrap',el=>{const rows=el.querySelectorAll('.pascal-row');const row=rows[rows.length-1];const start=row.firstElementChild.getBoundingClientRect().left, left=el.getBoundingClientRect().left;const max=el.scrollWidth-el.clientWidth;el.scrollLeft=max;return {max,start,left,end:row.lastElementChild.getBoundingClientRect().right,right:el.getBoundingClientRect().right};});
    assert(r.max>0&&r.start>=r.left-.5&&r.end<=r.right+.5,JSON.stringify(r));
   }
   console.log('PASS',w+'×'+h,'mini-services: compact selector, actual touch 2+3, route sync',Math.round(z.y));
   current='/spravochnik/'; console.log('RUN',w,current); await go(current); await visible('#sprMenuToggle');
   await wfc(()=>document.querySelector('#sprLoader')?.style.display==='none'); console.log('READY',w,'reference loader dismissed');
   assert.equal(await page.$eval('#sprSidebar',el=>el.inert),true);
   const count=await page.$$eval('#sprTree li[data-id]',els=>els.length);
   assert(count<150&&count>0,'mobile must not build the entire hidden hierarchy: '+count);
   assert.equal(await page.$eval('#sprSearchInput',el=>{el.focus();return document.activeElement===el;}),false);
   await t('#sprMenuToggle'); await waitContent('#sprDrawerClose');
   await wfc(()=>document.querySelector('#sprSidebar').classList.contains('open')&&document.querySelector('#sprDrawerClose').getBoundingClientRect().x>0);
   const close=await bounds('#sprDrawerClose'); assert(close.w>=44&&close.h>=44&&close.right<=w+.5);
   await t('#sprSearchInput');await page.keyboard.type('Пифагора',{delay:15});
   await wfc(()=>[...document.querySelectorAll('#sprSearchList button')].some(x=>x.textContent.includes('Пифагора')));
   const target=await page.evaluateHandle(()=>[...document.querySelectorAll('#sprSearchList button')].find(x=>x.firstElementChild.textContent.trim()==='Теорема Пифагора'));
   await target.asElement().tap();
   await wfc(()=>document.querySelector('#sprTitle')?.textContent.trim()==='Теорема Пифагора');
   assert.equal(await page.$eval('#sprSidebar',el=>el.inert),true);
   await t('#sprMenuToggle'); await visible('#sprDrawerClose');
   await t('#sprDrawerClose'); await wfc(()=>document.querySelector('#sprSidebar').inert);
   assert.equal(await page.$eval('#sprMenuToggle',el=>el.getAttribute('aria-expanded')),'false');
   console.log('PASS',w+'×'+h,'reference: open/search/touch result/close, lazy initial tree nodes',count);
   current='/playground/'; await go(current); await visible('#pgShowCode');
   await wfc(()=>typeof document.querySelector('#bRun').onclick==='function');
   assert.equal(await page.$eval('#pgResultPane',el=>getComputedStyle(el).display),'none');
   await t('#bRun'); await visible('#pgResultPane');
   await wfc(()=>document.querySelector('#status')?.textContent.includes('скомпилировано'));
   await wfc(()=>{const canvas=document.querySelector('#sceneHost')?.shadowRoot?.querySelector('canvas');return canvas?.getBoundingClientRect().width>100;});
   const ws=await bounds('#ws'), hdr=await bounds('#app-header');
   assert(ws.y>=hdr.bottom-3&&ws.y<=hdr.bottom+32,'preview must scroll under header '+[w,ws.y,hdr.bottom]);
   await t('#pgShowCode'); await visible('#code');
   const editor=await page.$eval('#code',el=>({value:el.value,size:parseFloat(getComputedStyle(el).fontSize)}));
   assert(editor.value.length>10&&editor.size>=16);
   await page.$eval('#bAuto',b=>{b.checked=false;b.dispatchEvent(new Event('change'));});
   await page.$eval('#code',el=>{el.value='[ float x = 1;';el.dispatchEvent(new Event('input',{bubbles:true}));});
   await t('#bRun'); await wfc(()=>document.querySelector('#errs').textContent.includes('скобка'));
   assert.equal(await page.$eval('#ws',e=>e.dataset.pane),'code');
   await page.$eval('#code',(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));},editor.value);
   await t('#bFull'); await visible('#pgExitFull');
   const exit=await bounds('#pgExitFull'); assert(exit.w>=44&&exit.h>=44);
   assert(await page.$eval('#pgExitFull',el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));}),'full-screen exit must not sit behind the site header');
   await t('#pgExitFull'); await wfc(()=>!document.querySelector('#ws').classList.contains('fs'));
   await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw new Error('test mock');}}, configurable:true}));
   await t('#bShare'); await visible('#pgShareDialog');
   const share=await page.$eval('#pgShareUrl',e=>e.value); const packed=new URL(share).hash.slice(6);
   const bytes=Buffer.from(packed.slice(1),'base64url');
   assert.equal(new TextDecoder().decode(packed[0]==='z'?inflateRawSync(bytes):bytes),editor.value);
   await t('#pgShareCopy'); await wfc(()=>document.querySelector('#pgShareStatus')?.textContent.includes('выделена'));
   await t('#pgShareDialog form button'); await wfc(()=>!document.querySelector('#pgShareDialog').open);
   console.log('PASS',w+'×'+h,'GMS: Run reveals result, errors stay in code, fullscreen exit, share fallback round-trip');
   current='/'; await go(current);
   await t('#nav-toggle'); await wfc(()=>document.querySelector('#app-nav').classList.contains('nav-open'));
   const nav=await bounds('#app-nav'); assert(nav.bottom<=h+3&&nav.y>=59,[w,h,nav.bottom,nav.y]);
   await t('#app-nav a[data-nav-page="services"]');
   await page.waitForFunction(()=>location.pathname==='/mini-services/',{timeout:10000});
   await go('/');
   await t('#account-circle'); await visible('#auth-modal.active'); await waitContent('#auth-modal');
   const auth=await bounds('#auth-modal');
   assert(auth.y>=-1&&auth.bottom<=h+.5,'account bounds '+JSON.stringify(auth));
   await page.keyboard.press('Escape');
   await wfc(()=>!document.querySelector('#auth-modal').classList.contains('active'));
   assert.equal(await page.$eval('#account-circle',e=>document.activeElement===e),true);
   console.log('PASS',w+'×'+h,'shell: nav within viewport, touch navigation, account dialog and focus return');
  }
  await view(page,1280,900);
  current='/mini-services/';await go(current);assert.equal(await page.$eval('#svcGrid',e=>getComputedStyle(e).display),'grid');
  assert.equal(await page.$eval('#svcMobilePicker',e=>getComputedStyle(e).display),'none');
  await page.click('#svcGrid [data-id="calc"]');await wfc(()=>location.hash==='#calc');
  current='/playground/';await go(current);await visible('#pgCodePane');await visible('#pgResultPane');
  const a=await bounds('#pgCodePane'),b=await bounds('#pgResultPane');assert(a.right<b.x&&Math.abs(a.y-b.y)<2);
  await page.click('#bRun');await wfc(()=>document.querySelector('#status')?.textContent.includes('скомпилировано'));
  current='/spravochnik/';await go(current);await visible('#sprSearchInput');assert.equal(await page.$eval('#sprSidebar',e=>e.inert),false);
  current='/';await go(current);await page.focus('#account-circle');await page.keyboard.press('Enter');await visible('#auth-modal.active');
  await page.keyboard.press('Tab');assert.equal(await page.$eval('#auth-modal',e=>e.contains(document.activeElement)),true);
  await page.keyboard.press('Escape');assert.equal(await page.$eval('#account-circle',e=>e===document.activeElement),true);
  console.log('PASS desktop 1280×900 cards, split editor, persistent reference tree and keyboard-accessible account');
  assert.deepEqual(audit,[],'no unhandled errors with the offline service fixture');
 } finally{
   if(audit.length)console.log('PAGE ERRORS',JSON.stringify(audit));
   await browser.close();await new Promise(r=>server.close(r));
 }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
