const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const js = fs.readFileSync(path.join(__dirname,'../assets/js/board.js'),'utf8');
const start = js.indexOf('    const tracedCurve =');
const end = js.indexOf('    const underInk =',start);
assert.ok(start > 0 && end > start);
const historyStroke = vm.runInNewContext(js.slice(start,end) + '\nhistoryStroke');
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

test('stationary samples, sparse pressure and fallback limits', () => {
    const at = historyStroke({t:'pen',v:3,p:[0,0,0,0,30,0,30,0],pr:[]});
    assert.equal(at(.5).p.at(-2),15);
    assert.ok(at(.5).pr.every(p => p === .5));
    for (const p of [[],[0,0],[0,0,1,1],[0,0,1],[0,0,NaN,1],Array.from({length:10000},(_,i)=>i)])
        assert.equal(historyStroke({t:'pen',p}),null);
    assert.equal(historyStroke({t:'poly',p:[0,0,100,100]}),null);
});
