// Run with puppeteer-core and @sparticuz/chromium available (or set MF_BROWSER_DEPS).
// Optional MF_SITE_ROOT and MF_IDE_DIR select separate base and patched asset paths.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const dep=process.env.MF_BROWSER_DEPS?require('node:module').createRequire(path.join(process.env.MF_BROWSER_DEPS,'package.json')):require;
const root=path.resolve(process.env.MF_SITE_ROOT||path.join(__dirname,'..')),over=path.resolve(process.env.MF_IDE_DIR||root);
const pupp=dep('puppeteer-core'),chrome=dep('@sparticuz/chromium').default;
const origin='http://mathframe-ide.test';
const file='data/examples/kak-chitat-chasy-so-strelkami.gms';
const html=fs.readFileSync(path.join(over,'pages/admin/gms-ide.html'));
const src=fs.readFileSync(path.join(root,file),'utf8');
(async()=>{
 const b=await pupp.launch({executablePath:await chrome.executablePath(),headless:'shell',args:chrome.args});
 const outcomes=[];
 try {
 for(const [w,h,mode] of [[320,680,'denied'],[320,680,'mobile'],[390,844,'mobile'],[700,360,'mobile'],[1280,800,'desktop']]){
  const page=await b.newPage();await page.bringToFront();
  let requests=[],errors=[];
  page.on('pageerror', e=>errors.push(String(e.message)));
  await page.setViewport({width:w,height:h,isMobile:mode!=='desktop',hasTouch:mode!=='desktop',deviceScaleFactor:1});
  await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
  await page.setRequestInterception(true);
  page.on('request',req=>{
   const u=new URL(req.url());
   if(u.protocol==='data:'||u.protocol==='blob:'||u.protocol==='about:')return req.continue();
   if(u.origin!==origin)return req.abort();
   requests.push([req.method(),u.pathname,u.search]);
   if(u.pathname==='/admin/gms-ide/')return req.respond({status:200,contentType:'text/html',body:html});
   if(u.pathname==='/')return req.respond({status:200,contentType:'text/html',body:'<!doctype html><meta name="viewport" content="width=device-width"><p id="denied">Home</p>'});
   if(u.pathname==='/assets/js/auth.js'){
      // Synthetic grants are confined to this intercepted local test origin.
      const mock=`window.Auth={onAuthChange(cb){cb(${mode==='denied'?'null':'{uid:"fixture-user-01",email:"fixture@example.invalid"}'});},authHeader(){return {};}};window.firebase={firestore(){return {collection(){return {doc(){return {get:async()=>({exists:true,data:()=>({granted:true})})}}}}}}};`;
      return req.respond({status:200,contentType:'application/javascript',body:mock});
   }
   if(u.pathname==='/api/file'&&u.searchParams.get('path')===file&&req.method()==='GET')return req.respond({status:200,contentType:'text/plain',body:src});
   const p=path.join(root,u.pathname.slice(1));let body;try{body=fs.readFileSync(p);}catch{return req.respond({status:404,body:''});}
   const type={html:'text/html',js:'application/javascript',mjs:'application/javascript',woff2:'font/woff2',css:'text/css',svg:'image/svg+xml',json:'application/json'}[path.extname(p).slice(1)]||'application/octet-stream';
   return req.respond({status:200,contentType:type,body});
  });
  await page.goto(origin+'/admin/gms-ide/?open='+encodeURIComponent(file),{waitUntil:'domcontentloaded'});
  if(mode==='denied'){
    await page.waitForSelector('#denied',{timeout:9000});
    assert.ok(!requests.some(r=>r[1]==='/api/file'),'denied routes cannot read examples');
    await page.close(); console.log('PASS denied: redirected without reading the fixture');continue;
  }
  await page.waitForFunction(()=>document.querySelector('#code')?.value.includes('description'),{timeout:10000,polling:150});
  assert.equal(await page.$eval('#code',e=>e.value),src);
  const fit=async()=>{
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&innerWidth===document.documentElement.clientWidth));
    assert.equal(await page.evaluate(()=>innerWidth),w);
  };
  await fit();
  const tap=sel=>mode==='desktop'?page.click(sel):page.tap(sel);
  const visible=sel=>page.$eval(sel,e=>e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0);
  assert.ok(await visible('#code'));
  if(mode==='mobile'){
    assert.equal(await page.$eval('#gutter',e=>getComputedStyle(e).fontSize),'16px');
    await tap('#menuEdit .menu-btn');
    assert.ok(await page.$eval('#menuEdit .menu-drop',e=>e.getBoundingClientRect().left>=0&&e.getBoundingClientRect().right<=innerWidth));
    await tap('#editFind');
    assert.ok(await visible('#findBar'));
    await tap('#findClose');
    await tap('#idePreviewMode');
    assert.equal(await visible('#code'),false);
    assert.ok(await visible('#previewFrame'));
    await page.waitForFunction(()=>document.getElementById('previewFrame').srcdoc.includes('canvas'),{timeout:8000,polling:100});
    const scene=await (await page.$('#previewFrame')).contentFrame();
    await scene.waitForFunction(()=>!!document.querySelector('canvas'),{timeout:9000,polling:150});
    await tap('#themeLight');
    assert.equal(await page.$eval('#themeLight',e=>e.classList.contains('on')),true);
    await tap('#ideCodeMode');
    assert.ok(await visible('#code'));
    assert.equal(await page.$eval('#code',e=>e.value),src);
    await tap('#idePreviewMode');await tap('#previewClose');
    assert.ok(await visible('#code'));
    assert.equal(await page.$eval('#ideCodeMode',e=>e.getAttribute('aria-pressed')),'true');
    assert.equal(await page.$eval('#ideCodeMode',e=>e===document.activeElement),true);
  } else {
    assert.equal(await visible('#idePreviewMode'),false);
    assert.equal(await page.$eval('#gutter',e=>getComputedStyle(e).fontSize),'13px');
    // In the local non-secure origin the export is a blob download, never a repo write.
    await tap('#menuFile .menu-btn');
    await tap('#btnCompileRun');
    await page.waitForFunction(()=>document.getElementById('previewFrame').srcdoc.includes('canvas'),{timeout:8000,polling:100});
    assert.ok(await visible('#previewFrame') && await visible('#code'),'desktop retains side-by-side panes');
  }
  await fit();
  assert.ok(requests.filter(r=>r[1]==='/api/file').every(r=>r[0]==='GET'),'local preview never performs writes');
  assert.deepEqual(errors,[]);
  outcomes.push([w,h,mode]); console.log('PASS',w,h,mode);
  await page.close();
 }
 } finally {await b.close();}
 assert.equal(outcomes.length,4);
})().catch(err=>{console.error(err);process.exitCode=1;});
