'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const path=require('node:path');
const {createRequire}=require('node:module');
const {pathToFileURL}=require('node:url');
const req=createRequire(process.env.MFA_BROWSER_PACKAGE_JSON||__filename);
const load=async name=>(await import(pathToFileURL(req.resolve(name)))).default;
const repo=path.resolve(__dirname,'..');
const origin='https://math-frame.vercel.app';
(async()=>{
  const [chromium,puppeteer]=await Promise.all([load('@sparticuz/chromium'),load('puppeteer-core')]);
  const browser=await puppeteer.launch({args:chromium.args,headless:'shell',executablePath:await chromium.executablePath()});
  try{
    for(const provider of ['google.com','apple.com']){
      const c=await browser.createBrowserContext(),p=await c.newPage(),errors=[],posted=[];
      p.on('pageerror',e=>errors.push(e.message));
      await p.setRequestInterception(true);
      p.on('request',async r=>{
        const u=new URL(r.url());
        if(u.origin!==origin)return r.abort();
        if(u.pathname==='/api/board-auth/'){
          posted.push({body:JSON.parse(r.postData()),url:r.url(),origin:r.headers().origin});
          return r.respond({status:200,contentType:'application/json',body:'{"status":"ready"}'});
        }
        const f=u.pathname==='/board-sign-in/'?'/pages/board-sign-in.html':u.pathname;
        const mime=f.endsWith('.html')?'text/html':f.endsWith('.js')?'text/javascript':f.endsWith('.css')?'text/css':'application/octet-stream';
        try{return r.respond({status:200,contentType:mime,body:await fs.readFile(path.join(repo,f)),headers:{'Referrer-Policy':'no-referrer','Cache-Control':'no-store'}});}
        catch {return r.respond({status:404,body:''});}
      });
      await p.evaluateOnNewDocument(()=>{
        window.trace=[];
        const auth={
          async setPersistence(value){trace.push(['persistence',value]);},
          async signInWithPopup(provider){trace.push(['browser-popup',provider.id]);return {user:{getIdToken:async force=>{trace.push(['fresh-token',force]);return 'fixture.firebase.token';}}};},
          async signOut(){trace.push(['clear-provider-session']);}
        };
        function Google(){this.id='google.com';this.setCustomParameters=opts=>trace.push(['google-params',opts]);}
        function OAuth(id){this.id=id;this.addScope=scope=>trace.push(['apple-scope',scope]);}
        const compatAuth=Object.assign(()=>auth,{Auth:{Persistence:{NONE:'NONE'}},GoogleAuthProvider:Google,OAuthProvider:OAuth});
        window.firebase={initializeApp:()=>({auth:()=>auth}),auth:compatAuth};
      });
      const id='X'.repeat(43),proof='A'.repeat(43);
      await p.goto(origin+'/board-sign-in/#'+new URLSearchParams({session:id,proof,provider}),{waitUntil:'domcontentloaded'});
      await p.waitForSelector('#provider',{visible:true});
      const before=await p.evaluate(()=>({hash:location.hash,trace:window.trace,code:document.getElementById('pair-code').textContent}));
      assert.equal(before.hash,'','pairing fragment is scrubbed');
      assert(before.code.includes('XXXXXX'));
      assert(!before.trace.some(x=>x[0]==='browser-popup'),'must wait for explicit user confirmation');
      await p.click('#provider');
      await p.waitForFunction(()=>document.getElementById('status').textContent.includes('Вернитесь в приложение'));
      const trace=await p.evaluate(()=>window.trace);
      assert(trace.some(x=>x[0]==='browser-popup'&&x[1]===provider));
      assert(trace.some(x=>x[0]==='persistence'&&x[1]==='NONE'));
      assert(trace.some(x=>x[0]==='fresh-token'&&x[1]===true));
      assert(trace.some(x=>x[0]==='clear-provider-session'));
      assert.deepEqual(posted.map(({body,url})=>({body,url})),[{body:{action:'complete',id,browserProof:proof,idToken:'fixture.firebase.token'},url:origin+'/api/board-auth/'}]);
      // Fetch interception can expose the request before Chromium adds Origin.
      if(posted[0].origin!==undefined)assert.equal(posted[0].origin,origin);
      assert.deepEqual(errors,[]);
      console.log('PASS browser confirms '+provider+' only after click, matching code, no retained session, proof scrubbed, token only in same-origin POST');
      await c.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
