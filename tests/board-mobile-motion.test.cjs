// node --test tests/board-mobile-motion.test.cjs
const assert = require('node:assert/strict');
const { test } = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const js = fs.readFileSync(path.join(__dirname,'../assets/js/board.js'),'utf8');
const read = (a,b) => {
    const start=js.indexOf(a), end=js.indexOf(b,start);
    assert.ok(start>=0 && end>start);
    return js.slice(start,end);
};
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8, `${x} != ${y}`);
function fixture() {
    const recorded=[], overlays=[], pulses=[];
    const box = {
        cacheKey:'frame', tool:'select', sel:['s'], cur:null, drag:null, solidEditor:null, sectionDraft:null,
        lastSelection:null, leavingSelection:null, bcfg:{ms:true}, measureMotion:null, historyMotion:null,
        shared:false, curPage:'p1', perf:true, items:[],
        canEdit:()=>true, overLimit:()=>false, toast:()=>{}, clone:it=>JSON.parse(JSON.stringify(it)),
        depsAfter:()=>[], putItems:()=>{}, selectMade:()=>{}, render:()=>{}, hoverHandle:()=>{},
        inView:()=>true, historyDrawing:()=>null,
        historyReplacement:()=>assert.fail('3D rotation must not use a replacement/fade'),
        motionEnabled:()=>box.perf, stopBoardEffects:()=>{box.historyMotion=null},
        pulseHistory:k=>pulses.push(k), boardTransition:k=>overlays.push(k),
        apply:(op,backwards)=>{box.items=op.mod.map(pair=>pair[backwards?0:1])},
        record:op=>recorded.push(op), selItems:()=>box.items,
        layoutText:()=>({w:80}),
    };
    // Actual native commit, selection edits, solid fitting, and interpolator;
    // only persistence, input and canvas transport are mocked.
    const api=vm.runInNewContext(
        read('    const SUB1 = ','    function drawSolid(')+
        read('    function historyMorph(', '    const boardEffects = ')+
        read('    function historyPlan(', '    function advanceHistory(')+
        read('    function commit(', '    function record(')+
        read('    function applyToSel(', '    const PEN_DEF = ')+
        '({solidFit,applyToSel,historyTransition})',box);
    box.items=[api.solidFit({id:'s',t:'solid',kind:'box',sx:14,sy:14,sz:14,cx:0,cy:0,yaw:0,pitch:.2,z:1})];
    const rotate=()=>api.applyToSel(n=>{n.yaw=(n.yaw||0)+Math.PI/5;api.solidFit(n)},true);
    return {api,box,recorded,overlays,pulses,rotate};
}
test('mobile 3D button rotates continuously via native geometry and records one exact undo step',()=>{
    assert.match(js,/add\('bdMobileRotate'[^\n]+applyToSel\(n=>\{n\.yaw=\(n\.yaw\|\|0\)\+Math\.PI\/5; solidFit\(n\);\},true\)/);
    const {box,recorded,overlays,pulses,rotate}=fixture();
    rotate();
    assert.equal(recorded.length,1);
    assert.deepEqual(overlays,[]);
    assert.deepEqual(pulses,[]);
    near(box.items[0].yaw,Math.PI/5);
    near(box.historyMotion.plan.at(0)[0].yaw,0);
    for(const t of [.1,.25,.5,.75,.9]) {
        const [v]=box.historyMotion.plan.at(t);
        near(v.yaw,t*Math.PI/5);
        assert.equal(v.sx,14); assert.equal(v.sy,14); assert.equal(v.sz,14);
        assert.ok(v.w>0&&v.h>0);
    }
    near(box.historyMotion.plan.at(1)[0].yaw,Math.PI/5);
});
test('rapid repeated rotation starts at the currently shown yaw and undo returns to the real previous yaw',()=>{
    const {api,box,recorded,overlays,pulses,rotate}=fixture();
    rotate();
    box.historyMotion.position=.35;
    const initialShown=box.historyMotion.plan.at(.35)[0].yaw;
    rotate();
    near(box.historyMotion.plan.at(0)[0].yaw,initialShown);
    near(box.historyMotion.plan.at(1)[0].yaw,2*Math.PI/5);
    near(recorded[1].mod[0][0].yaw,Math.PI/5);
    near(recorded[1].mod[0][1].yaw,2*Math.PI/5);
    box.historyMotion.position=.6;
    const shown=box.historyMotion.plan.at(.6)[0].yaw;
    api.historyTransition('undo',recorded[1]);
    box.apply(recorded[1],true);
    near(box.historyMotion.plan.at(1)[0].yaw,shown);
    near(box.historyMotion.plan.at(0)[0].yaw,Math.PI/5);
    assert.deepEqual(pulses,['undo']);
    assert.deepEqual(overlays,[]);
});
test('reduced motion commits immediately; default desktop property edits keep existing transition',()=>{
    const {api,box,recorded,overlays,rotate}=fixture();
    box.perf=false; rotate();
    near(box.items[0].yaw,Math.PI/5);
    assert.equal(recorded.length,1);
    assert.equal(box.historyMotion,null);
    box.perf=true;
    api.applyToSel(n=>{n.yaw+=.15;api.solidFit(n)});
    assert.deepEqual(overlays,['change']);
    assert.equal(box.historyMotion,null);
});
