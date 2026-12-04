'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const m=require('../../assets/js/mf-school.js');
const dec=m.decimal, f=s=>m.fraction(s).value;
const text=m.fractionText;
test('decimal parsing is strict and preserves grouping, signs, exponents and large integers',()=>{
  assert.equal(text(dec('−1 200,25')),'-4801/4');
  assert.equal(text(dec('1e-3')),'1/1000');
  assert.equal(text(dec('.25')),'1/4');
  assert.equal(text(dec('9007199254740993')),'9007199254740993');
  for (const s of ['12abc','1 00','1,2.3','1e999','1e','.', '2 3 4','-']) assert.equal(dec(s),null,s);
});
test('fractions normalize notation and do not divide by zero',()=>{
  assert.equal(text(f('−1 / 2')),'-1/2');
  assert.equal(text(f('+1 ⁄ 4')),'1/4');
  assert.equal(text(f('-1 2/3')),'-5/3');
  assert.equal(text(f('1 / -6')),'-1/6');
  assert.equal(text(f('0 / -999')),'0');
  assert.equal(m.fraction('1/0').error,'zero');
  assert.equal(m.operate(f('1/2'),f('0'),'/'),null);
});
test('fraction operations use exact arithmetic; decimal rendering marks truncation',()=>{
  assert.equal(text(m.operate(f('9007199254740992'),f('1'),'+')),'9007199254740993');
  assert.equal(text(m.operate(f('1/3'),f('2/3'),'+')),'1');
  assert.deepEqual(m.decimalText(f('-1/3'),5),{text:'-0.33333…',exact:false});
  assert.deepEqual(m.decimalText(f('1/8'),5),{text:'0.125',exact:true});
  assert.equal(m.exactText(f('1/3')),'1/3');
});
test('proportions distinguish invalid denominators, identity, contradiction and valid unknowns',()=>{
  const p=(...args)=>m.proportion(args.map(x=>x===null?null:f(x)));
  for(const [k,values,expected] of [
    [0,[null,'2','3','4'],'3/2'],[1,['3',null,'2','5'],'15/2'],
    [2,['3','2',null,'4'],'6'],[3,['3','2','1',null],'2/3']
  ]) {
    const res=p(...values);assert.equal(res.index,k);assert.equal(text(res.value),expected);
  }
  assert.equal(p('3','0','1',null).kind,'denominator');
  assert.equal(p('1','5','0',null).kind,'none');
  assert.deepEqual(p('0','5','0',null),{kind:'any',index:3,nonzero:true});
  assert.equal(p('0.1','0.3','1','3').kind,'true');
  assert.equal(p('1','3','0.33333333333333','1').kind,'false');
});
test('decimal ties and directed rounding use exact decimal arithmetic',()=>{
  assert.equal(m.rounding(dec('1.005'),2).nearest,'1.01');
  const r=m.rounding(dec('−1,25'),1);
  assert.deepEqual([r.nearest,r.floor,r.ceil,r.trunc],['-1.3','-1.3','-1.2','-1.2']);
  assert.equal(m.rounding(dec('9007199254740993'),0).nearest,'9007199254740993');
  assert.equal(m.rounding(dec('0.1'),1.5),null);
  assert.equal(m.rounding(dec('-0.001'),2).nearest,'0.00');
});
test('scientific normalization works on rounding carry, tiny numbers and zero',()=>{
  assert.deepEqual(m.rounding(dec('9.999'),2).standard,{coefficient:'1.00',exponent:1});
  assert.deepEqual(m.rounding(dec('0.00099'),2).standard,{coefficient:'9.90',exponent:-4});
  assert.deepEqual(m.rounding(dec('0'),2).standard,{coefficient:'0.00',exponent:0});
});
