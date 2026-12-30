// From repo root: CHROMIUM_PATH=/path/to/chromium node tools/board/check-rendering.cjs
// Uses Playwright with all external routes disabled; Firebase collaboration has its own mock test.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,headless:true,args:['--no-sandbox']});
 try {
 const page=await browser.newPage({viewport:{width:1050,height:760},deviceScaleFactor:1});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const root=process.cwd();
 await page.route('**/*',async route=>{
  const u=new URL(route.request().url());if(u.host!=='mathframe.test')return route.abort();
  const pathName=path.join(root,u.pathname);
  if(!fs.existsSync(pathName)||!fs.statSync(pathName).isFile())return route.fulfill({status:404,body:''});
  if(u.pathname==='/assets/js/board.js'){
   let body=fs.readFileSync(pathName,'utf8');
   if(process.env.MF_BASELINE)body=require('node:child_process').execSync('git show HEAD:assets/js/board.js',{encoding:'utf8'});
   body=body.replace("    const sharedId = (params.get", "    window.__boardTest = { drawList, drawScene, hit, contrastMode: () => typeof getContrastFilter === 'function' && getContrastFilter(), items: () => items, view: () => ({...view,W,H}), setItems: v => {items=v;}, initView: (v) => {view=v;} };\n    const sharedId = (params.get");
   return route.fulfill({contentType:'application/javascript',body});
  }
  return route.fulfill({path:pathName});
 });
 await page.addInitScript(()=> {
  if(!localStorage.getItem('boardSmoke')) {
   localStorage.setItem('boardSmoke','1');localStorage.setItem('theme','light');
   localStorage.setItem('mf-board-v1',JSON.stringify({items:[{t:'line',id:'line',x1:3000,y1:4000,x2:3100,y2:4000,c:'ink',w:3}],bg:'none',view:{x:0,y:0,k:1}}));
  }
 });
 await page.goto('http://mathframe.test/pages/board.html');
 await page.waitForFunction(()=>window.__boardTest?.view().W>100);
 const snap=await page.evaluate(()=>{
  const api=window.__boardTest, v=api.view();
  const canvas=document.createElement('canvas');canvas.width=240;canvas.height=60;const ctx=canvas.getContext('2d');
  ['#111','#808080','#eee'].forEach((color,i)=>{ctx.fillStyle=color;ctx.fillRect(i*80,0,80,60)});
  api.drawList(ctx,[{t:'line',c:'contrast',w:6,x1:5,y1:25,x2:235,y2:25},{t:'line',c:'contrast',w:6,x1:120,y1:8,x2:120,y2:42}]);
  const p=(x,y)=>Array.from(ctx.getImageData(x,y,1,1).data).slice(0,3);
  ctx.fillStyle='#f00'; ctx.fillRect(0,42,80,18);
  ctx.fillStyle='#00f'; ctx.fillRect(80,42,80,18);
  api.drawList(ctx,[{t:'line',c:'contrast',w:6,x1:5,y1:50,x2:155,y2:50}]);
  const data={contrastMode:api.contrastMode(),colorSamples:[p(30,50),p(100,50)],midX:v.x+v.W/2/v.k,midY:v.y+v.H/2/v.k,samples:[p(30,25),p(100,25),p(120,25),p(215,25),p(30,29),p(100,29),p(215,29)]};
  api.initView({x:0,y:0,k:1});
  const fixture=Array.from({length:5000},(_,i)=>{
   const x=i<100 ? 20+(i%10)*50 : 5000+i*5,y=i<100?20+Math.floor(i/10)*40:5000+i*7;
   return {id:'ink'+i,t:'pen',c:'contrast',w:4,p:Array.from({length:80},(_,j)=>j%2?y+Math.sin(j):x+j*.4)};
  });
  api.setItems(fixture);
  api.drawScene();
  const t0=performance.now();for(let i=0;i<8;i++)api.drawScene();
  const renderMs=(performance.now()-t0)/8, t1=performance.now();
  for(let i=0;i<20;i++) fixture.forEach(it=>api.hit(it,(-160+i),-100,6));
  return {...data,renderMs,hitMs:(performance.now()-t1)/20};
 });
 console.log(JSON.stringify({snap,errors}));
 if(!process.env.MF_BASELINE){
  assert.equal(snap.midX,3050);assert.equal(snap.midY,4000);
  assert.deepEqual(snap.colorSamples,[[0,0,0],[255,255,255]]);
  assert.deepEqual(snap.samples,[[255,255,255],[0,0,0],[0,0,0],[0,0,0],[17,17,17],[128,128,128],[238,238,238]]);
  assert.deepEqual(errors.filter(e=>e!=='firebase is not defined'),[]);
  await page.reload(); await page.waitForFunction(()=>window.__boardTest?.view().W>100);
  assert.equal(await page.evaluate(()=>{const v=window.__boardTest.view();return v.x+v.W/2/v.k;}),3050);
  await page.locator('#bdShapesBtn').click();
  assert.equal(await page.locator('[data-sid=psq],[data-sid=cube],[data-tool=arrow]').count(),0);
  await page.locator('[data-sid=prect]').click({button:'right'});
  await page.locator('[data-precise=prect]').click();
  await page.locator('#bdFlatOptions [name=a]').fill('36');
  await page.locator('#bdFlatOptions [name=b]').fill('72');
  await page.locator('#bdFlatOptions button[type=submit]').click();
  assert.equal(await page.locator('#bdFlatOptions').count(),0);
  assert.deepEqual(await page.evaluate(()=>{
    const p=window.__boardTest.items().find(i=>i.t==='poly').p;
    return [Math.abs(p[2]-p[0]),Math.abs(p[5]-p[3])];
  }),[36,72]);
  await page.locator('#bdShapesBtn').click();
  await page.locator('[data-sid=box]').click({button:'right'});
  await page.locator('[data-precise=cube]').click();
  await page.locator('#bdSolidOptions input[type=number]').fill('4');
  await page.locator('#bdSolidOptions button[type=submit]').click();
  assert.equal(await page.locator('#bdSolidOptions').count(),0);
  assert.equal(await page.evaluate(()=>window.__boardTest.items().some(i=>i.t==='solid'&&i.kind==='cube'&&i.exact3)),true);
  const clickStage = async (x,y) => {
    const stage = await page.locator('#bdStage').boundingBox();
    await page.mouse.click(stage.x+x,stage.y+y);
  };
  const drag = async (x,y,dx,dy) => {
    const stage = await page.locator('#bdStage').boundingBox();
    await page.mouse.move(stage.x+x,stage.y+y);
    await page.mouse.down();
    await page.mouse.move(stage.x+x+dx,stage.y+y+dy,{steps:5});
    await page.mouse.up();
  };
  const make = async id => {
    await page.locator('#bdShapesBtn').click();
    await page.locator('[data-sid='+id+']').click();
    assert.equal(await page.locator('#bdFlatOptions,#bdSolidOptions').count(),0);
  };
  await make('prect');
  await page.keyboard.down('Shift');
  await drag(160,115,100,60);
  await page.keyboard.up('Shift');
  assert.equal(await page.evaluate(()=>{
    const p=window.__boardTest.items().filter(i=>i.t==='poly').at(-1).p;
    return Math.abs(p[2]-p[0])===Math.abs(p[5]-p[3]) && Math.abs(p[2]-p[0])>50;
  }),true);
  await make('box');
  await page.keyboard.down('Shift');
  await drag(350,120,125,75);
  await page.keyboard.up('Shift');
  assert.equal(await page.evaluate(()=>window.__boardTest.items().some(i=>i.t==='solid'&&i.kind==='cube'&&!i.exact3)),true);
  await make('ptri');
  for(const [x,y] of [[250,300],[300,240],[350,300]]) await clickStage(x,y);
  await page.locator('[data-tool=point]').click();
  await clickStage(400,200);
  assert.deepEqual(await page.evaluate(()=>{
    const items = window.__boardTest.items();
    return [items.filter(i=>i.t==='point').length,items.some(i=>i.label||i.lb?.some(Boolean)),items.filter(i=>i.t==='poly').at(-1).p.length];
  }),[12,false,6]);
  await page.locator('[data-tool=line]').click();
  await page.locator('#bdVector').click();
  await drag(500,140,130,0);
  assert.equal(await page.evaluate(()=>window.__boardTest.items().at(-1).t),'arrow');
  await page.locator('[data-tool=select]').click();
  await clickStage(550,140);
  await page.locator('#bdVector').click();
  assert.equal(await page.evaluate(()=>window.__boardTest.items().at(-1).t),'line');
  await page.locator('#bdUndo').click();
  assert.equal(await page.evaluate(()=>window.__boardTest.items().at(-1).t),'arrow');
  assert.deepEqual(errors.filter(e=>e!=='firebase is not defined'),[]);
  console.log('Board reload, direct drawing, numeric shape dialogs, blank vertices and vector mode passed');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
