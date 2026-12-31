const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const js=fs.readFileSync('assets/js/board.js','utf8');
const start=js.indexOf('    const SUB1 = '),end=js.indexOf('    function drawSolid(',start);
const ss=js.indexOf('    function sketchSolid('),se=js.indexOf('    // Отдельный запрос',ss);
const ms=js.indexOf('    function drawMeasures('),me=js.indexOf('    // ================= ЛАСТИК',ms);
assert.ok(start>=0&&end>start&&ss>=0&&se>ss&&ms>=0&&me>ms);
const env={
  UNIT:50,R2:v=>Math.round(v*100)/100,view:{k:1},W:2200,H:2200,dpr:1,
  fmtM:v=>(Math.round(v*10)/10).toString().replace('.',','),
  frameOf:it=>({cx:it.x+it.w/2,cy:it.y+it.h/2,w:it.w,h:it.h}),
  toScreen:(x,y)=>({x:x+600,y:y+600}),
  rotPt:(x,y,cx,cy,a)=>({x:cx+(x-cx)*Math.cos(a)-(y-cy)*Math.sin(a),y:cy+(x-cx)*Math.sin(a)+(y-cy)*Math.cos(a)})
};
const lib=vm.runInNewContext(js.slice(start,end)+js.slice(ss,se)+js.slice(ms,me)+'({sketchItems,solidProj,solidFit,drawMeasures})',env);
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} vs ${b}`);
const ctx={save(){},restore(){},setLineDash(){},setTransform(){},measureText(s){return {width:s.length*7}}};
function tags(it){const t={used:[]};lib.drawMeasures(ctx,it,t);return t.used.map(p=>p.t)}
const d=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
test('2D sides stay 14 and 10 at every viewport fit size and zoom',()=>{
  const sketch={points:{A:[0,0],B:[14,0],C:[14,10],D:[0,10]},segments:[['A','B'],['B','C'],['C','D'],['D','A']]};
  for(const width of [100,350,900])for(const zoom of [.4,1,3]){
    env.view.k=zoom;
    const o=lib.sketchItems(sketch,12,20,width).list.filter(x=>x.t==='line');
    assert.deepEqual(Array.from(o,l=>Math.hypot(l.x2-l.x1,l.y2-l.y1)/50),[14,10,14,10]);
    assert.ok(tags(o[0]).includes('14'));
    assert.ok(tags(o[1]).includes('10'));
  }
});
test('circle radius stays exact instead of fitting to width',()=>{
  env.view.k=1;
  const o=lib.sketchItems({points:{O:[0,0]},circles:[{center:'O',radius:14}]},10,10,100).list[0];
  near(Math.hypot(o.x2-o.x1,o.y2-o.y1)/50,14);
  assert.ok(tags(o).includes('r = 14'));
});
test('actual 3D cube has six faces, twelve true edges and stable measurements under rotation and visual rescale',()=>{
  env.view.k=1;
  const pts={A:[0,0,0],B:[14,0,0],C:[14,0,14],D:[0,0,14],A1:[0,14,0],B1:[14,14,0],C1:[14,14,14],D1:[0,14,14]};
  const faces=[['A','B','C','D'],['A1','B1','C1','D1'],['A','B','B1','A1'],['B','C','C1','B1'],['C','D','D1','C1'],['D','A','A1','D1']];
  const it=lib.sketchItems({points:pts,faces,segments:[],dashed:[['A','C1']]},20,20,400).list[0];
  assert.equal(it.t,'solid');assert.equal(it.kind,'custom');assert.equal(it.exact3,true);assert.equal(it.dashed3,'0,6');
  assert.deepEqual(Array.from(it.lb),Object.keys(pts));
  const projection=lib.solidProj(it);assert.equal(projection.m.f.length,6);assert.equal(projection.m.edges.length,13);
  assert.equal(projection.front.filter(Boolean).length,3);
  for(const e of projection.m.edges.filter(e=>e.f.length))near(d(projection.m.v[e.a],projection.m.v[e.b]),14);
  assert.ok(tags(it).filter(x=>x==='14').length>=3);
  const original=JSON.stringify(projection.P);
  it.yaw+=.9;it.pitch+=.21;it.scale3*=1.3;lib.solidFit(it);
  assert.notEqual(JSON.stringify(lib.solidProj(it).P),original);
  assert.ok(tags(it).filter(x=>x==='14').length>=3);
});
test('native box and cylinder are exact solids, with independent display size',()=>{
  env.view.k=1;
  const box=lib.sketchItems({solid:{kind:'box',dimensions:[14,8,10]}},10,20,500).list[0];
  assert.deepEqual([box.sx,box.sy,box.sz],[7,4,5]);
  const values=tags(box);for(const n of ['14','8','10'])assert.ok(values.includes(n),JSON.stringify(values));
  box.scale3*=2;lib.solidFit(box);assert.deepEqual([box.sx,box.sy,box.sz],[7,4,5]);
  const cylinder=lib.sketchItems({solid:{kind:'cyl',dimensions:[7,14]}},10,20,400).list[0];
  assert.ok(tags(cylinder).includes('r = 7'));assert.ok(tags(cylinder).includes('h = 14'));
});
