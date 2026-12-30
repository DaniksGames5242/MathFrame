const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const { test } = require('node:test');

const js = fs.readFileSync(path.join(__dirname, '../assets/js/board.js'), 'utf8');
const start = js.indexOf("    const SUB1 = ");
const end = js.indexOf('    function drawSolid(', start);
assert.ok(start >= 0 && end > start);
const lib = vm.runInNewContext(js.slice(start, end) +
  '({ solidModel, customSolidModel, sectionSegments, sectionPlaneThrough, makeSolid, solidProj, solidFit, exactSolidAxes, parseSectionPlane })');
const plain = (data) => JSON.parse(JSON.stringify(data));
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
const model = (kind, axes) => ({ kind, sx: axes[0], sy: axes[1], sz: axes[2], yaw: 0, pitch: 0, cx: 0, cy: 0 });

test('cube creation respects aspect ratio even with an oblong drag', () => {
  const s = lib.makeSolid('cube', 0, 0, 480, 60, { c: 'ink', w: 1 });
  near(s.sx, s.sy);
  near(s.sy, s.sz);
  assert.ok(s.h <= 60 + 1e-9);
});

test('default view keeps the three corners of triangular bases distinct on small screens', () => {
  for (const kind of ['prism','tpyr']) {
    const s = lib.makeSolid(kind,0,0,95,130,{c:'ink',w:4});
    const xs = lib.solidProj(s).P.slice(0,3).map(p=>p[0]).sort((a,b)=>a-b);
    assert.ok(Math.min(xs[1]-xs[0],xs[2]-xs[1]) > 20,kind);
  }
});

test('a wide triangular prism leaves room between its projected bases', () => {
  const s = lib.makeSolid('prism',0,0,390,260,{c:'ink',w:4});
  const ys = lib.solidProj(s).P.map(p=>p[1]);
  assert.ok(Math.min(...ys.slice(3))-Math.max(...ys.slice(0,3)) > .2*s.h);
});

test('radii and all independently entered dimensions are mathematical model parameters', () => {
  assert.deepEqual(plain(lib.exactSolidAxes('box', 2, 4, 8)), [1, 2, 4]);
  assert.deepEqual(plain(lib.exactSolidAxes('cyl', 3, 10)), [3, 5, 3]);
  assert.deepEqual(plain(lib.exactSolidAxes('sph', 6)), [6, 6, 6]);
  const m = lib.solidModel('prism'), v = m.v.slice(0, 3);
  const lengths = v.map((a,i) => Math.hypot(...a.map((x,j) => x-v[(i+1)%3][j])));
  lengths.forEach((x) => near(x, 2));
  const box = model('box', [3, 2, 4]);
  const b1 = lib.solidFit(box).w;
  box.scale3 = 2;
  near(lib.solidFit(box).w, b1 * 2);
  assert.deepEqual([box.sx, box.sy, box.sz], [3,2,4]);
});

test('custom coordinate rows support isolated points, edges and planar faces', () => {
  const obj = lib.customSolidModel('0 0 0\n2 0 0\n0 2 0\n1 2 3', '1 2 3; 2 4');
  assert.equal(obj.v.length, 4);
  assert.deepEqual(plain(obj.lb), ['A','B','C','D']);
  assert.equal(obj.f.length, 1);
  assert.equal(obj.edges.length, 4);
  assert.equal(lib.customSolidModel('3 4 5', '').edges.length, 0);
  assert.throws(() => lib.customSolidModel('0 0 0\n0 2 0\n1 2 3', '2 9'));
  assert.throws(() => lib.customSolidModel('0 0 0\n2 0 0\n0 2 0\n1 2 3', '1 2 3 4'));
});

test('cube central, tangent and empty section contours', () => {
  const m = lib.solidModel('cube');
  const central = lib.sectionSegments(m,m.v,lib.parseSectionPlane('0 2 0 0'));
  assert.equal(central.length, 4);
  central.forEach(([a,b]) => { near(a[1], 0); near(b[1], 0); near(Math.hypot(...a.map((x,i) => x-b[i])),2); });
  assert.equal(lib.sectionSegments(m,m.v,lib.parseSectionPlane('0 1 0 1')).length, 4);
  assert.equal(lib.sectionSegments(m,m.v,lib.parseSectionPlane('0 1 0 2')).length, 0);
  assert.throws(() => lib.parseSectionPlane('0 0 0 1'));
});

test('section of a concave face never bridges the gap between its arms', () => {
  const m = lib.customSolidModel('0 0 0; 3 0 0; 3 3 0; 2 3 0; 2 1 0; 1 1 0; 1 3 0; 0 3 0', '1 2 3 4 5 6 7 8');
  const intervals = lib.sectionSegments(m,m.v,lib.parseSectionPlane('0 1 0 2')).map((s) => s.map((p) => p[0]).sort()).sort();
  assert.deepEqual(plain(intervals), [[0,1],[2,3]]);
});

test('projection cache reuses stable geometry and invalidates on rotation', () => {
  const m = model('box', [1, 2, 4]);
  const old = lib.solidProj(m);
  m.cx = 40;
  assert.equal(lib.solidProj(m), old);
  m.pitch = .7;
  assert.notEqual(lib.solidProj(m), old);
});

test('a section plane can be constructed through three numbered spatial points', () => {
  const vertices = [[0,0,2],[2,0,2],[2,1,0]];
  const p = lib.parseSectionPlane('@ 1 2 3', vertices);
  near(Math.hypot(...p.slice(0,3)),1);
  vertices.forEach((v) => near(p[0]*v[0]+p[1]*v[1]+p[2]*v[2],p[3]));
  assert.throws(() => lib.parseSectionPlane('@ 1 2 2',vertices));
  assert.throws(() => lib.parseSectionPlane('@ 1 2 3',[[0,0,0],[1,1,1],[2,2,2]]));
});

test('additional points and faces are local to the edited solid and follow its dimensions', () => {
  const box = model('box', [2,3,4]);
  const built = { ...box, vertices3:'2 1 0\n0 0 0', topology3:'1 9\n9 10 2' };
  const {m,P} = lib.solidProj(built);
  assert.equal(m.fixed,8);
  assert.equal(m.f.length,7);
  assert.equal(m.edges.length,16);
  assert.deepEqual(plain(P[8]),[4,3,0]);
  assert.equal(lib.solidProj(box).m.v.length,8);
  assert.equal(lib.solidProj(box).m.edges.length,12);
  built.sy = 5;
  near(lib.solidProj(built).P[8][1],5);
});

test('one isolated point can define a section together with two cube vertices', () => {
  const it = { ...model('cube', [2,2,2]), vertices3:'3 0 0', topology3:'' };
  const anchors = [{a:8,b:8,t:0},{a:0,b:1,t:.5},{a:6,b:7,t:.5}];
  it.plane3 = lib.sectionPlaneThrough(it,anchors);
  const {loops,section} = lib.solidProj(it);
  assert.equal(loops.length,1);
  assert.equal(section.length,4);
  assert.throws(()=>lib.sectionPlaneThrough({...it,vertices3:''},anchors));
});

test('dragged projections use both dimensions of wide and tall frames', () => {
  for (const kind of ['box','pyr','tpyr','prism','cyl','cone']) {
    for (const [w,h] of [[420,60],[64,230],[180,165]]) {
      const s = lib.makeSolid(kind,40,25,w,h,{c:'ink',w:2});
      near(s.w,w); near(s.h,h);
      near(s.x,40); near(s.y,25);
      assert.ok(s.sy > 0);
      if (['cyl','cone'].includes(kind)) near(s.sx,s.sz);
    }
  }
});
