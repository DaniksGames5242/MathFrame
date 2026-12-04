'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const m=require('../../assets/js/mf-school.js');
function brute(n){if(n<2)return false;for(let k=2;k*k<=n;k++)if(n%k===0)return false;return true;}
test('exact primality agrees with independent trial division on ordinary inputs',()=>{
  for(let n=-10;n<=2000;n++)assert.equal(m.isPrime64(BigInt(n)),brute(n),String(n));
});
test('64-bit boundary and strong pseudoprimes',()=>{
  assert.equal(m.isPrime64(2305843009213693951n),true);
  assert.equal(m.isPrime64(18446744073709551557n),true);
  assert.equal(m.isPrime64(341550071728321n),false);
  assert.equal(m.isPrime64(3825123056546413051n),false);
  assert.equal(m.isPrime64(18446744073709551615n),false);
  assert.equal(m.isPrime64(18446744073709551616n),null);
});
test('factorization verifies sign, bounds and full products',()=>{
  assert.deepEqual(m.factorize(-60n),{negative:true,factors:[2,2,3,5]});
  assert.equal(m.factorize(0n).error,'zero');
  assert.equal(m.factorize(1000000000001n).error,'range');
  assert.deepEqual(m.factorize(999979n*999983n).factors,[999979,999983]);
});
test('divisor enumeration recovers exactly the divisors and the proper sum',()=>{
  for (const n of [1,6,28,97,144,1000]){
    const expected=Array.from({length:n},(_,i)=>i+1).filter(i=>n%i===0).map(BigInt);
    const result=m.divisors(BigInt(n));assert.deepEqual(result.values,expected);
    assert.equal(result.properSum,expected.reduce((a,b)=>a+b,0n)-BigInt(n));
  }
});
test('remainders, power, and inverse are exact with large and negative inputs',()=>{
  assert.deepEqual(m.modular(9007199254740993n,1n,3n),{residue:0n,power:0n,inverse:null});
  const r=m.modular(-123456789012345678901n,123n,9999999967n);
  const M=9999999967n, A=-123456789012345678901n;
  let expected=1n;
  for(let i=0;i<123;i++)expected=((expected*A)%M+M)%M;
  assert.equal(r.power,expected);
  if(r.inverse!==null)assert.equal((r.residue*r.inverse)%M,1n);
  assert.deepEqual(m.modular(7n,2n,1n),{residue:0n,power:0n,inverse:null});
  assert.equal(m.modular(2n,-1n,3n).error,'range');
});
