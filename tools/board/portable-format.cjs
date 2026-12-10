const assert = require('node:assert/strict');
const portable = require('../../assets/js/board-portable.js');

const tree = {t:'row',k:[{t:'ch',v:'x',c:'var'},{t:'sup',exp:{t:'row',k:[{t:'ch',v:'2',c:'num'}]}}]};
const data = {bg:'cells',pages:[{id:'p1',name:'Отрезок'},{id:'pABC',name:'Формула'},{id:'pDEF',name:'Куб'}],items:[
    {id:'line1',t:'line',z:1,x1:-4,y1:-7,x2:22,y2:17,w:4,c:'contrast',_sz:54,ls:'dash',dl:6},
    {id:'text1',pg:'pABC',t:'text',x:10,y:15,s:24,w:0,c:'ink',text:'Формула: $x^{2}$',fx:[JSON.stringify(tree)]},
    {id:'cube1',pg:'pDEF',t:'solid',kind:'cube',x:-44,y:-45,w:88,h:90,c:'ink',lw:2,cx:0,cy:0,sx:1.75,sy:1.75,sz:1.75,scale3:20,yaw:-.55,pitch:.38,exact3:true,lb:['A','B','C','D','E','F','G','H']},
],view:{x:1,y:2,k:3}};
const encoded = portable.encode('Доска',data);
const x = portable.parse(encoded);
assert.equal(x.version,1);
assert.deepEqual(x.pages,data.pages);
assert.deepEqual(x.items[1],data.items[1]);
assert.deepEqual(x.items[2],data.items[2]);
assert(!('view' in x));
assert(!('_sz' in x.items[0]));
assert.equal(x.items[0].ls,'dash');
const checkReject=(patch,pattern)=>{const y=structuredClone(x);patch(y);assert.throws(()=>portable.parse(JSON.stringify(y)),pattern);};
checkReject(y=>{y.version=2},/версия/);
checkReject(y=>{y.items[0].pg='pDEAD'},/лист/);
checkReject(y=>{y.items[1].id=y.items[0].id},/повторяющ|объект/);
checkReject(y=>{y.pages.push(y.pages[0])},/повторяющ/);
checkReject(y=>{y.items[0].w=-3},/размер/);
checkReject(y=>{y.items[0].x1='5'},/диапазон/);
checkReject(y=>{y.items[0].launch='website'},/поля/);
checkReject(y=>{y.items[0].c='external'},/цвет/);
checkReject(y=>{y.items[1].fx=['{"t":"missing"}']},/поле формулы/);
checkReject(y=>{y.items[1].text='Formula: $\\unsupported{a}$'},/формула/);
checkReject(y=>{y.items[2].plane3=[0,1,0,0]},/Сечения/);
checkReject(y=>{y.items[2].kind='custom'},/3D/);
checkReject(y=>{y.items.push({id:'asset',pg:'p1',t:'img',src:'asset'})},/не поддерживает/);
checkReject(y=>{y.items=Array(5001).fill(y.items[0])},/список/);
assert.throws(()=>portable.parse(' '.repeat(portable.maxBytes+1)),/8 МБ/);
assert.throws(()=>portable.parse('{invalid-json'),/JSON/);
console.log('Portable format: 1 exact round-trip, 16 rejected inputs');
