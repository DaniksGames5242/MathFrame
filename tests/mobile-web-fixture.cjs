const fs=require('node:fs/promises'), path=require('node:path'),http=require('node:http'),{createRequire}=require('node:module'),{pathToFileURL}=require('node:url');
const req=createRequire(process.env.MFA_BROWSER_PACKAGE_JSON || __filename);
const load=async m=>(await import(pathToFileURL(req.resolve(m)))).default;
const root=path.resolve(process.env.MFA_WEB_ROOT||path.join(__dirname,'..'));
const routes={
'/':'/pages/home.html','/spravochnik/':'/pages/spravochnik.html','/mini-services/':'/pages/mini-services.html',
'/playground/':'/pages/playground.html','/ai-agent/':'/pages/ai-agent.html','/support/':'/pages/support.html','/forum/':'/pages/forum.html',
'/privacy/':'/pages/privacy.html','/terms/':'/pages/terms.html','/admin/gms-ide/':'/pages/admin/gms-ide.html',
};
async function setup(){
 const server=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://127.0.0.1');
  const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.gms':'text/plain','.svg':'image/svg+xml','.woff2':'font/woff2'};
  if(u.pathname==='/api/seo/'&&u.searchParams.get('kind')==='topics'){
    const topics=require(path.join(root,'api/_seo_topics.js'));
    res.status=n=>{res.statusCode=n;return res;};
    res.json=data=>{res.setHeader('content-type','application/json');return res.end(JSON.stringify(data));};
    res.send=(data)=>res.end(data);
    req.query=Object.fromEntries(u.searchParams);
    return topics(req,res);
  }
  let f=routes[u.pathname]||u.pathname;
  try {const name=path.join(root,f);const b=await fs.readFile(name);res.setHeader('content-type',mime[path.extname(name)]||'application/octet-stream');res.end(b);}
  catch{res.statusCode=404;res.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const [chromium,pp]=await Promise.all([load('@sparticuz/chromium'),load('puppeteer-core')]);
 const browser=await pp.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:'shell'});
 const page=await browser.newPage();
 await page.setRequestInterception(true);
 page.on('request',req=> req.url().startsWith(url+'/')||/^(about|data|blob):/.test(req.url())?req.continue():req.abort());
 return {server,browser,page,url};
}
const view=(p,w,h)=>p.setViewport({width:w,height:h,isMobile:w<1000,hasTouch:w<1000,deviceScaleFactor:1});
async function metrics(page){
 return page.evaluate(()=>{
  const W=innerWidth, H=innerHeight, $=s=>document.querySelector(s), rect=e=>e?e.getBoundingClientRect():null;
  const header=rect($('#app-header')), main=rect($('main'));
  const ident=e=>[e.tagName,e.id,e.classList.length?[...e.classList].slice(0,3).join('.'):'',e.textContent?.trim().replace(/\s+/g,' ').slice(0,45)].filter(Boolean).join(':');
  const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&!e.closest('[inert]');
  const z = [...document.querySelectorAll('main *,#app-header [id],.tb *')].filter(e=>{
   if(!visible(e)||['svg','path','LINE','line','polyline','CANVAS'].includes(e.tagName))return false;
   const r=rect(e);
   if(r.width<2||r.height<2||(r.left>=-2&&r.right<=W+2))return false;
   for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(['clip','hidden','auto','scroll'].includes(s.overflowX)&&rect(p).right<=W+2&&rect(p).left>=-2&&p!==e)return false;}
   return true;
  }).slice(0,10).map(e=>[ident(e),Math.round(rect(e).left),Math.round(rect(e).right)]);
  const actions=[...document.querySelectorAll('main [role=button], main button,main a[href],main select,main input:not([type=hidden])')].filter(e=>{
   if(!visible(e)||e.closest('nav[aria-hidden=true]'))return false;const r=rect(e);
   return r.width>2&&r.height>2&&r.width<35||r.height>2&&r.height<35&&r.width>2;
  });
  const boxes=['#app-nav','#sprMenuToggle','.spr-sidebar','.spr-sidebar-overlay','.spr-example','.spr-desc-col','.svc-nav','#work','.ws','.tb','#viewEditor .pane','#viewEditor .pane:nth-of-type(3)','.fx-layout','main','.settings-modal','.modal.active'].map(sel=>{const e=$(sel),r=rect(e);return e&&r?.width>0&&r?.height>0?[sel,Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height),e.scrollWidth-e.clientWidth]:null;}).filter(Boolean);
  return {W,H,docW:document.documentElement.scrollWidth,docH:document.documentElement.scrollHeight,header:[header?.width,header?.height],mainY:main?.top,z,actions:actions.slice(0,12).map(e=>[ident(e),Math.round(rect(e).width),Math.round(rect(e).height)]),boxes};
 });
}
async function run(){
 const {server,browser,page,url}=await setup();
 try{
  for(const [w,h] of [[320,680],[360,720],[390,844],[430,932],[844,390],[1280,900]]){
   await view(page,w,h);
   for(const route of Object.keys(routes)){
    await page.goto(url+route,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>!!document.querySelector('#app-nav')||document.readyState==='complete',{timeout:3500}).catch(()=>{});
    if(route==='/spravochnik/')await page.waitForSelector('#sprSearchInput',{visible:true,timeout:1400}).catch(()=>{});
    await new Promise(r=>setTimeout(r,85));
    console.log(JSON.stringify({w,h,route,...await metrics(page)}));
   }
  }
 }finally{await browser.close();await new Promise(r=>server.close(r));}
}
module.exports={setup,view,metrics};
if(require.main===module)run().catch(e=>{console.error(e);process.exitCode=1;});
