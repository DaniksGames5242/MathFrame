'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const m=require('../../assets/js/mf-school.js'), a=require('../../assets/js/mf-analytics.js');
const matrix=data=>data.map(r=>r.map(x=>m.fraction(String(x)).value));
const near=(observed,expected,rel=1e-10)=>assert.ok(Math.abs(observed/expected-1)<=rel,observed+' vs '+expected);
test('inverse and determinant of a small but invertible matrix stay exact',()=>{
  const A=matrix([['1e-9',0],[0,'2e-9']]);
  const inv=m.matrix(A,null,'invA').cells;
  assert.deepEqual(inv.map(r=>r.map(m.fractionText)),[['1000000000','0'],['0','500000000']]);
  assert.equal(m.fractionText(m.matrix(A,null,'detA').determinant),'1/500000000000000000');
});
test('inverse with rational and pivot-swapped matrices gives the identity',()=>{
  for(const A of [matrix([[0,'1/3'],['2/5','7/2']]),matrix([[1,2,4],[2,1,0],[3,2,9]])]){
    const inv=m.matrix(A,null,'invA').cells;
    m.matrix(A,inv,'mul').cells.forEach((row,i)=>row.forEach((v,j)=>assert.equal(m.fractionText(v),i===j?'1':'0')));
  }
  assert.equal(m.matrix(matrix([['1/3','1/3'],['2/3','2/3']]),null,'invA').error,'singular');
  assert.equal(m.fractionText(m.matrix(matrix([[0,1],[1,0]]),null,'detA').determinant),'-1');
});
test('real eigenvalues handle small roots, sign and repeated roots',()=>{
  let r=m.eigen2(matrix([[1,0],[0,'1e-16']]));
  near(r.values[0],1);near(r.values[1],1e-16);
  r=m.eigen2(matrix([[-1000,0],[0,1]]));near(r.values[0],1);near(r.values[1],-1000);
  assert.deepEqual(m.eigen2(matrix([[3,1],[0,3]])).values,[3,3]);
  assert.equal(m.eigen2(matrix([[0,-1],[1,0]])).error,'complex');
});
test('descriptive statistics handle singleton and avoid overflowing the mean',()=>{
  assert.deepEqual(a.describe([7]),{mean:7,median:7,min:7,max:7,variance:0,sd:0});
  const s=a.describe([1e308,1e308]);assert.equal(s.mean,1e308);assert.equal(s.median,1e308);assert.equal(s.variance,0);
  assert.equal(a.describe([-1e308,1e308]).mean,0);
});
test('affine fits distinguish degenerate inputs and preserve slope with a large common offset',()=>{
  assert.equal(a.fitLinear([1,1,1],[1,2,3]).error,'constantX');
  assert.deepEqual(a.fitLinear([1,2,3],[7,7,7]),{intercept:7,slope:0,r:null});
  const line=a.fitLinear([1,2,3],[3,1,-1]);near(line.intercept,5);near(line.slope,-2);near(line.r,-1);
  const off=a.fitLinear([1e12+1,1e12+2,1e12+3],[3,5,7]);near(off.slope,2);near(off.r,1);
});
test('normal tails match reference values, symmetry and exact center',()=>{
  assert.deepEqual(a.normalProbabilities(0),{left:.5,right:.5});
  for(const [z,expected] of [[1,.15865525393145705],[1.96,.024997895148220435],[8,6.220960574271784e-16],[10,7.619853024160526e-24]]){
    near(a.normalProbabilities(z).right,expected);
    near(a.normalProbabilities(-z).left,expected);
  }
});
test('binomial endpoints distinguish zero from underflow and agree with an exact small case',()=>{
  assert.deepEqual(a.binomial(5,3,0),{value:0,underflow:false});
  assert.equal(a.binomial(5,5,1).value,1);
  assert.equal(a.binomial(1000,1000,.01).underflow,true);
  near(a.binomial(10,5,.5).value,252/1024);
  near(a.binomial(1e7,5e6,.5).value,.000252313245894,4e-8);
});
