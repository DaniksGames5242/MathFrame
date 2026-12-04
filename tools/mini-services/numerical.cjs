'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {MFMath:m}=require('../alg-solver/load.cjs');
const near=(actual,expected,tol=1e-8)=>assert.ok(Math.abs(actual-expected)<tol, '`'+actual+'` ≠ '+expected);

test('smooth, curved endpoint, reversed and zero-width integrals',()=>{
  near(m.integrateEstimate(x=>x*x,0,1).value,1/3);
  near(m.integrateEstimate(Math.sin,0,Math.PI).value,2);
  near(m.integrateEstimate(Math.sqrt,1,0).value,-2/3);
  assert.equal(m.integrateEstimate(()=>42,1,1).value,0);
});
test('off-grid pole and undefined endpoint cannot be reported as a finite integral',()=>{
  assert.equal(m.integrateEstimate(x=>1/(x-.12345),0,1).error,'precision');
  assert.equal(m.integrateEstimate(x=>1/Math.sqrt(x),0,1).error,'undefined');
});
test('disagreeing integration grids do not confidently report aliased high-frequency values',()=>{
  const out=m.integrateEstimate(x=>Math.cos(256*Math.PI*x),0,1);
  if(!out.error) near(out.value,0);
});
test('partial sums do not stop on zero and are marked partial',()=>{
  const out=m.sumTermRange(n=>n%2===0?1:0,1,Infinity);
  assert.equal(out.value,100000);
  assert.equal(out.count,200000);
  assert.equal(out.partial,true);
  assert.equal(m.sumTermRange(n=>1/n,1,Infinity).partial,true);
});
test('finite series checks indices and uses compensated addition',()=>{
  const out=m.sumTermRange(n=>[1e16,1,-1e16][n],0,2);
  assert.equal(out.value,1); assert.equal(out.partial,false); assert.equal(out.count,3);
  assert.equal(m.sumTermRange(n=>n,1.5,5).error,'range');
  assert.equal(m.sumTermRange(n=>n,2,1).error,'range');
  assert.equal(m.sumTermRange(n=>1/n,-1,5).index,0);
});
test('Euler does not step past the target and handles the final short step',()=>{
  const f=x=>{assert.ok(x>=0&&x<1);return 1;};
  const out=m.eulerEstimate(f,0,0,1,.3); assert.equal(out.value,1);assert.equal(out.steps,4);
  assert.equal(m.eulerEstimate(()=>1,1,1,0,.3).value,0);
  assert.equal(m.eulerEstimate(()=>2,0,0,1,2).value,2);
  assert.equal(m.eulerEstimate(()=>NaN,0,3,0,.3).value,3);
});
test('Euler reports undefined values, invalid step, and excessive workloads',()=>{
  assert.equal(m.eulerEstimate(x=>1/x,0,1,1,.3).error,'undefined');
  assert.equal(m.eulerEstimate(()=>1,0,0,1,0).error,'range');
  assert.equal(m.eulerEstimate(()=>1,0,0,1,1e-9).error,'budget');
});
test('CRT keeps all digits and independently satisfies the original congruences',()=>{
  const mods=[9999991n,9999973n,9999971n], rs=[5557896n,5760131n,720891n];
  const result=m.solveCongruences(rs,mods);
  assert.equal(result.residue,1234567890123456789n);
  assert.equal(result.modulus,999993500012869992953n);
  mods.forEach((mod,i)=>assert.equal(result.residue%mod,rs[i]));
});
test('generalized CRT compared with exhaustive search over 225 small residue pairs',()=>{
  for(let a=1;a<=5;a++) for(let b=1;b<=5;b++)
    for(let r=0;r<a;r++) for(let s=0;s<b;s++){
      const possible=[...Array(a*b).keys()].filter(x=>x%a===r&&x%b===s);
      const out=m.solveCongruences([BigInt(r),BigInt(s)],[BigInt(a),BigInt(b)]);
      if(!possible.length) assert.equal(out.error,'inconsistent');
      else {
        assert.equal(out.residue,BigInt(possible[0]));
        assert.equal(out.modulus,BigInt(possible.length===1?a*b:possible[1]-possible[0]));
      }
    }
  assert.equal(m.solveCongruences([-2n,4n],[4n,6n]).residue,10n);
});
