// Deterministic sketch construction for fully understood planar problems.
// No answer/solution steps and no additional construction for finding an answer.
const spatial = /(?:куб[а-я]*|параллелепипед|пирамид|призм[а-я]*|цилиндр|конус|тетраэдр|стереометр|в\s+пространств|шар[а-я]*|сфер[а-я]*)/i;
async function localPlanarSketch(text) {
  if (spatial.test(text)) return null;
  let modules;
  try {
    modules = await Promise.all([
      import('../assets/js/geo/geo-input.js'),
      import('../assets/js/geo/geo-parse.js'),
      import('../assets/js/geo/geo-model.js')
    ]);
  } catch { return null; }
  const [{prepareGeometryInput},{parseProblem},{buildModel,evalQ}] = modules;
  const prepared = prepareGeometryInput(text, {});
  if (prepared.invalidMeasurement) return null;
  const r = parseProblem(prepared.input), ir = r.ir;
  // A complete parse of actual measurements is required. Otherwise the existing
  // AI path supplies the missing geometry; never silently discard unknown data.
  if (!ir.figure || r.unknown.length || !ir.given.some(g=>['length','perimeter','area','inradius','circumradius','midline'].includes(g.kind))) return null;
  const supported=new Set(['bisector','median','altitude','midpoint','intersection','bisectorMeet','pointOn','segment']);
  if(ir.constructions.some(c=>!supported.has(c.kind)))return null;
  let model;
  try { model = buildModel(ir); } catch { return null; }
  if(!model.consistent) return {invalid:true};
  for(const g of ir.given) if(g.kind==='length'){
    let len;
    try { len=evalQ(model,g); } catch { return null; }
    // Verify actual coordinates, not the residual/visual projection alone.
    if(typeof len!=='number' || !Number.isFinite(len))return null;
    if(Math.abs(len-g.value)>Math.min(.025,Math.max(1e-7,Math.abs(g.value)*.001))) return null;
  }
  const points={};
  for(const [n,p] of Object.entries(model.pts))if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))points[n]=[p.x,p.y];
  const segments=[],dashed=[],seen=new Set();
  const add=(a,b,style=segments)=>{
    if(!points[a]||!points[b]||a===b)return;
    const key=[a,b].sort().join('|');
    if(!seen.has(key)){style.push([a,b]);seen.add(key)}
  };
  const V=ir.figure.vertices;
  V.forEach((v,i)=>add(v,V[(i+1)%V.length]));
  const seg=(pair,style=segments)=>{if(typeof pair==='string'&&pair.length===2)add(pair[0],pair[1],style)};
  for(const c of ir.constructions){
    if(['bisector','median','altitude'].includes(c.kind))add(c.vertex,c.point,dashed);
    else if(c.kind==='bisectorMeet')c.vertices.forEach(v=>add(v,c.point,dashed));
    else if(c.kind==='intersection')c.lines.forEach(l=>seg(l));
    else if(c.kind==='segment')seg(c.seg);
  }
  // Referenced distances, including diagonals, are part of the task.
  for(const g of [...ir.given,...ir.find])if(g.kind==='length')seg(g.seg);
  return {points,segments,dashed,circles:[]};
}

// Standard 3D bodies with all required dimensions stated and no extra
// construction can be built exactly without requesting AI. Complex conditions
// (sections, diagonals, named arbitrary points) still go through its 3D schema.
async function localSpatialSketch(text){
  if(!spatial.test(text)||/сечени|диагонал|угол|перпендик|отрез|точк|плоскост|касател|вписан|описан|проекц|параллельн(?![а-я]*\s+прямоугольн)/i.test(text))return null;
  const {prepareGeometryInput}=await import('../assets/js/geo/geo-input.js').catch(()=>({prepareGeometryInput:null}));
  const prepared=prepareGeometryInput?prepareGeometryInput(text,{}):{input:text};
  if(prepared.invalidMeasurement)return null;
  const t=prepared.input;
  // Named arbitrary vertices or unparsed formulae are not safe to infer.
  if(/(?:[A-ZА-Я][0-9]?){2,}/.test(t)||/(?:[=]\s*[-(√]|\d\s*[*/^√])/u.test(t))return null;
  const get=(field)=>{
    const m=t.match(new RegExp('(?:'+field+')(?:\\s+(?:куба|параллелепипеда|основания|шара|сферы|цилиндра|конуса))?\\s*(?:(?:равн[а-я]*|составляет|=)\\s*)?(\\d+(?:[.,]\\d+)?)(?!\\d|[.,]\\d)','i'));
    const v=m?Number(m[1].replace(',','.')):null;
    return Number.isFinite(v)&&v>0&&v<=1e5?v:null;
  };
  let kind,dimensions;
  if(/куб[а-я]*/i.test(t)){kind='cube';dimensions=[get('ребр[а-я]*|сторон[а-я]*')];}
  else if(/прямоугольн[а-я]*\s+параллелепипед/i.test(t)){kind='box';dimensions=[get('длин[а-я]*'),get('высот[а-я]*'),get('ширин[а-я]*|глубин[а-я]*')];}
  else if(/цилиндр/i.test(t)){kind='cyl';dimensions=[get('радиус'),get('высот[а-я]*')];}
  else if(/конус/i.test(t)){kind='cone';dimensions=[get('радиус'),get('высот[а-я]*')];}
  else if(/шар[а-я]*|сфер[а-я]*/i.test(t)){kind='sph';dimensions=[get('радиус')];}
  if(!kind||dimensions.some(x=>x==null))return null;
  // Don't omit other numerical data not belonging to these dimensions.
  const numbers=[...t.matchAll(/(?<![\p{L}\d])\d+(?:[.,]\d+)?/gu)].map(m=>Number(m[0].replace(',','.')));
  const remaining=[...dimensions];
  for(const n of numbers){const i=remaining.indexOf(n);if(i<0)return null;remaining.splice(i,1);}
  if(remaining.length)return null;
  return {solid:{kind,dimensions}};
}
module.exports={localPlanarSketch,localSpatialSketch};
