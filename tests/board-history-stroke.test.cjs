const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const js = fs.readFileSync(path.join(__dirname,'../assets/js/board.js'),'utf8');
const start = js.indexOf('    const tracedCurve =');
const end = js.indexOf('    const underInk =',start);
assert.ok(start > 0 && end > start);
const {historyStroke,pressureSamples} = vm.runInNewContext(js.slice(start,end) + '\n({historyStroke,pressureSamples})');
const near = (a,b,tol=1e-8) => assert.ok(Math.abs(a-b) < tol, a + ' vs ' + b);
const length = p => {
    let n=0;
    for (let i=2;i<p.length;i+=2) n += Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);
    return n;
};

test('unequal stylus samples interpolate position and pressure, reversible without mutation', () => {
    const it = {t:'pen', id:'s', c:'contrast', w:4, v:3, p:[0,0,10,0,10,90], pr:[0,.1,1], th:.6, tp:.4};
    const original = structuredClone(it);
    const at = historyStroke(it);
    assert.equal(at(0),null);
    assert.equal(at(1),it);
    assert.deepEqual([...at(.1).p],[0,0,10,0]);
    for (const f of [.9,.5,.15,.01,.35,.99999]) {
        const part = at(f);
        near(length(part.p),100*f);
        assert.equal(part.pr.length,part.p.length/2);
        near(part.pr.at(-1),f);
        assert.equal(part.th,it.th);
        assert.equal(part.tp,it.tp);
        assert.equal(part.w,it.w);
    }
    assert.deepEqual([...at(.5).p],[0,0,10,0,10,40]);
    assert.deepEqual(it, original);
});

test('mouse pressure and position follow the smoothed curve, not the raw corner', () => {
    const it = {t:'pen',v:2,p:[0,0,100,0,100,100],pr:[0,.5,1],w:5};
    const at = historyStroke(it);
    const mid = at(.5);
    assert.equal(mid.v,3);
    assert.ok(mid.p.at(-2)<95 && mid.p.at(-1)>5);
    near(mid.p.at(-2)+mid.p.at(-1),100);
    near(mid.pr.at(-1),.5);
    near(length(mid.p)*2,length(at(.999999).p),.001);
    near(at(.999999).p.at(-1),100,.001);
    assert.equal(at(1),it);
});

test('marker and legacy pen follow quadratic bends and the final straight segment', () => {
    for (const t of ['marker','pen']) {
        const it = {t,p:[0,0,100,0,100,100],w:8,c:'ink'};
        const at = historyStroke(it);
        const mid = at(.5), last = at(.999999);
        near(length(mid.p)*2,length(last.p),.001);
        assert.ok(mid.p.at(-2)<100 && mid.p.at(-1)>0);
        near(mid.p.at(-1),50*(1-Math.sqrt(1-mid.p.at(-2)/100))**2,.3);
        near(last.p.at(-2),100);
        near(last.p.at(-1),100,.001);
        assert.equal(mid.pr,undefined);
        assert.equal(at(1),it);
    }
});

test('stationary samples, sparse pressure, short and incompatible paths', () => {
    const at = historyStroke({t:'pen',v:3,p:[0,0,0,0,30,0,30,0],pr:[]});
    assert.equal(at(.5).p.at(-2),15);
    assert.ok(at(.5).pr.every(p => p === .5));
    near(historyStroke({t:'marker',p:[0,0,1,1],w:20})(.5).p[2],.5);
    for (const p of [[],[0,0],[0,0,0,0],[0,0,1],[0,0,NaN,1]])
        assert.equal(historyStroke({t:'pen',p}),null);
    assert.equal(historyStroke({t:'poly',p:[0,0,100,100]}),null);
});

test('two Chaikin passes preserve normal ink geometry and pressure', () => {
    const it = {t:'pen', v:2, p:[0,0,10,5,20,7,23,11,45,65],pr:[.2,.3,.7,.9,.4]};
    let points = it.pr.map((z,i) => [it.p[2*i],it.p[2*i+1],z]);
    for (let pass=0; pass<2; pass++) {
        const next=[points[0]];
        for (let i=1;i<points.length;i++) {
            for (const t of [.25,.75])
                next.push(points[i].map((v,j)=>points[i-1][j]*(1-t)+v*t));
        }
        next.push(points.at(-1));
        points=next;
    }
    assert.deepEqual(Array.from(pressureSamples(it),p=>[...p]),points);
    near(historyStroke(it).lengthWorld,length(points.flatMap(p=>p.slice(0,2))));
});

test('50,000 stylus samples retain sharp corners, a pressure spike and exact travel on reversal', () => {
    const p=[], pr=[];
    for (let i=0; i<50000; i++) {
        const x=i<16427 ? i : i<34567 ? 16427 : 16427-(i-34567);
        const y=i<16427 ? 0 : i<34567 ? i-16427 : 34567-16427;
        p.push(x,y);
        pr.push(i===21691 ? 1 : .15);
    }
    const it={t:'pen',p:Object.freeze(p),pr:Object.freeze(pr),w:6,v:3};
    const at=historyStroke(it);
    near(at.lengthWorld,49999);
    assert.equal(at(1),it);
    assert.equal(at(0),null);
    const late=at(.97);
    assert.ok(late.p.length<5000);
    assert.ok(late.pr.includes(1));
    for (const d of [49998.5,34567,21691,21690.5,16427,49.75,21690.5,49002]) {
        const q=at(d/at.lengthWorld);
        near(length(q.p),d);
        assert.equal(q.pr.length*2,q.p.length);
        const j=Math.floor(d);
        for (const axis of [0,1]) near(q.p.at(-2+axis),p[j*2+axis]+(p[j*2+2+axis]-p[j*2+axis])*(d-j));
        near(q.pr.at(-1),pr[j]+(pr[j+1]-pr[j])*(d-j));
    }
});

test('long mouse ink, marker and legacy pen have bounded frame size and full endpoints', () => {
    for (const n of [2000,50000]) {
        const p=[], pr=[];
        for (let i=0; i<n; i++) {
            p.push(i*.25,0);
            pr.push(i/(n-1));
        }
        for (const style of [{t:'pen',pr,v:2},{t:'marker'},{t:'pen'}]) {
            const it={...style,p,w:5};
            const at=historyStroke(it);
            near(at.lengthWorld,(n-1)*.25);
            assert.equal(at(1),it);
            for (const f of [.01,.7321,.999999,.42]) {
                const part=at(f);
                assert.ok(part.p.length<5000);
                assert.equal(part.p[0],0);
                near(part.p.at(-2),at.lengthWorld*f);
                if (style.pr) near(part.pr.at(-1),f);
                else assert.equal(part.pr,undefined);
            }
        }
    }
});

test('a dense marker curve follows the original arc-length order even across repeated turns', () => {
    const p=[];
    for (let i=0;i<12000;i++) p.push(i*.08,30*Math.sin(i/90));
    const at=historyStroke({t:'marker',p,w:6});
    assert.ok(at.lengthWorld>2*p.at(-2));
    let x=0;
    for (let i=1;i<100;i++) {
        const part=at(i/100);
        assert.ok(part.p.at(-2)>x);
        x=part.p.at(-2);
        near(part.p.at(-1),30*Math.sin(x/(.08*90)),.01);
    }
});
