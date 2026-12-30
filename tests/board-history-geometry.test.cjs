// node --test tests/board-history-geometry.test.cjs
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
const { historyMorph,solidFit } = vm.runInNewContext(
    read('    const SUB1 = ','    function drawSolid(')+
    read('    function historyMorph(', '    const boardEffects = ')+
    '({historyMorph,solidFit})', {layoutText:()=>({w:80})}
);
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8, x+' != '+y);
const point=(id,x,y)=>({id,t:'point',w:2,x,y});
const radians=d=>d*Math.PI/180;

test('moving and resizing uses independent snapshots and exact endpoints',()=>{
    const a=Object.freeze({id:'i',t:'img',src:'data:x',x:10,y:15,w:100,h:90});
    const b=Object.freeze({...a,x:30,y:-5,w:50,h:30});
    const run=historyMorph([a],[b]);
    assert.deepEqual(run(0),[a]);
    assert.deepEqual(run(1),[b]);
    const [frame]=run(.5);
    near(frame.x,20); near(frame.y,5); near(frame.w,75); near(frame.h,60);
    assert.equal(frame.src,a.src);
    const text={id:'txt',t:'text',x:0,y:0,text:'Дано'};
    near(historyMorph([text],[{...text,tw:120}])(.5)[0].tw,100);
});

test('a rotated polygon preserves its lengths and coincident free points through a half turn',()=>{
    const shape=Object.freeze({id:'p',t:'poly',p:Object.freeze([0,0,10,0,0,6]),cl:1});
    const to={...shape,p:[10,6,0,6,10,0]};
    const run=historyMorph([shape,point('a',0,0),point('b',10,0)],[to,point('a',10,6),point('b',0,6)]);
    for (const t of [.1,.5,.75]) {
        const [p,a,b]=run(t);
        near(p.p[0],a.x); near(p.p[1],a.y);
        near(p.p[2],b.x); near(p.p[3],b.y);
        near(Math.hypot(a.x-b.x,a.y-b.y),10);
        near(Math.hypot(a.x-p.p[4],a.y-p.p[5]),6);
    }
    assert.deepEqual(shape.p,[0,0,10,0,0,6]);
});

test('rotated groups follow their common pivot, including translated box corners',()=>{
    const box={id:'i',t:'img',x:6,y:-3,w:8,h:6};
    const run=historyMorph([box,point('p',0,10)],[{...box,x:-4,y:7,rot:Math.PI/2},point('p',-10,0)]);
    const [b,p]=run(.5), d=Math.sqrt(50);
    near(b.x+4,d); near(b.y+3,d); near(b.rot,Math.PI/4);
    near(p.x,-d); near(p.y,d);
    const points=historyMorph([point('a',10,0),point('b',0,10)],[point('a',0,10),point('b',-10,0)]);
    near(points(.5)[0].x,d);
});

test('rotation follows the short arc and a solid is refitted from its actual 3D projection',()=>{
    const a=solidFit({id:'s',t:'solid',kind:'box',sx:5,sy:3,sz:2,cx:0,cy:0,
        pitch:0,rot:radians(170),yaw:radians(-170)});
    const b=solidFit({...a,scale3:3,rot:radians(-170),yaw:radians(170)});
    const [n]=historyMorph([a],[b])(.5);
    near(n.rot,Math.PI); near(n.yaw,-Math.PI);
    near(n.w,20); near(n.h,12); near(n.x,-10); near(n.scale3,2);
    assert.equal(a.scale3,undefined);
});

test('an edited vertex moves independently and a style or content change uses the fallback',()=>{
    const poly={id:'p',t:'poly',p:[0,0,10,0,0,5],w:2};
    const mid=historyMorph([poly],[{...poly,p:[0,0,20,0,0,5]}])(.5);
    assert.deepEqual([...mid[0].p],[0,0,15,0,0,5]);
    const a={id:'i',t:'img',src:'a',x:1,y:2,w:3,h:4};
    assert.equal(historyMorph([a],[{...a,x:9,src:'b'}]),null);
    assert.equal(historyMorph([poly],[{...poly,p:[3,3]}]),null);
    assert.equal(historyMorph([poly],[{...poly,w:4}]),null);
    assert.equal(historyMorph([poly],[{...poly,p:[...poly.p]}]),null);
    const text={id:'t',t:'text',text:'x',x:0,y:1};
    assert.equal(historyMorph([text],[{...text,text:'y',x:4}]),null);
    assert.equal(historyMorph([a],[]),null);
});
