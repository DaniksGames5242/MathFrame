import chromium from '@sparticuz/chromium';
import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

const base=process.env.MFA_URL||'http://127.0.0.1:8871/pages/mini-services.html';
const repo=process.env.MFA_REPO||fileURLToPath(new URL('../../',import.meta.url)).replace(/\/$/,'');
const browser=await puppeteer.launch({args:chromium.args,executablePath:await chromium.executablePath(),headless:'shell'});
const page=await browser.newPage();
const errors=[], requests=[], rows=[], mockPlan=[], mockObserved=[];
page.on('pageerror',x=>errors.push(x.message));
page.on('requestfailed',r=>requests.push([r.url(),r.failure()?.errorText]));
if (base.includes('127.0.0.1')) {
 await page.setRequestInterception(true);
 page.on('request',async r=>{
    if(r.url().startsWith('data:')||r.url().startsWith('blob:'+new URL(base).origin+'/'))return r.continue();
    if([new URL('/api/ai-task',base).href,new URL('/api/ai-task/',base).href].includes(r.url())){
      let body={};try{body=JSON.parse(r.postData()||'{}');}catch(e){}
      mockObserved.push({task:body.task,mode:body.mode,jpeg:/^data:image\/jpeg;base64,/.test(body.image||'')});
      let next=mockPlan.shift()||{status:500,data:{error:'Unexpected AI request in local test'}};
      return r.respond({status:next.status||200,contentType:'application/json',body:JSON.stringify(next.data)});
    }
    if(!r.url().startsWith(new URL(base).origin+'/')) return r.abort();
    let path=new URL(r.url()).pathname;
    if(path==='/mini-services/')path='/pages/mini-services.html';
    const contentType=({js:'application/javascript',mjs:'application/javascript',html:'text/html',css:'text/css',json:'application/json',svg:'image/svg+xml',woff2:'font/woff2'})[path.split('.').pop()]||'application/octet-stream';
    try { return r.respond({status:200,contentType,body:fs.readFileSync(repo+path)}); }
    catch(e) {return r.respond({status:404,contentType:'text/plain',body:'Not found'});}
  });
}
let mobile=process.argv.includes('--mobile');
await page.setViewport(mobile?{width:390,height:844,isMobile:true,hasTouch:true,deviceScaleFactor:2}:{width:1280,height:900});
await page.emulateMediaFeatures([{name:'prefers-reduced-motion',value:'reduce'}]);
const click=async s=>page.$eval(s,e=>e.click());
const all=async s=>page.$$eval(s,es=>es.map(e=>e.dataset.id));
const raw=async s=>page.$eval(s,e=>e.innerText).catch(()=>null);
const opts=async (s,values)=>page.$$eval(s,(es,vs)=>vs.forEach((v,i)=>{if(v==null)return; if(!es[i])throw Error('missing input '+i); es[i].value=v; es[i].dispatchEvent(new Event('input',{bubbles:true}));}),values);
const expr=async s=>page.$eval('#work .mfld', (e,v)=>e.__mfField.setExpr(v),s);
const enter=async ()=>page.keyboard.press('Enter');
const sleep=ms=>new Promise(x=>setTimeout(x,ms));
const open=async id=>click('#svcGrid .svc[data-id="'+id+'"]');
const tab=async id=>click('#work .conv-chip[data-id="'+id+'"]');
const sub=async id=>click('#work .geo-subchip[data-id="'+id+'"]');
const fld='#work input:not([type=hidden]):not([type=file]):not([type=checkbox])';
const out='#work .out';
const body='#work';
const rec=(name,expected,actual,pass)=>rows.push({name,expected,actual,pass});
const math=async(name,expected,s,values,pattern)=>{const start=errors.length;try{if(values) await opts(s,values); await page.waitForFunction(()=>!document.querySelector('#work .num-busy'),{timeout:8000}); const got=await raw(out); rec(name,expected,got,pattern.test(got??'')&&errors.length===start);}catch(e){rec(name,expected,String(e),false);}};
const key=async t=>page.$$eval('#work .calc-key',(es,t)=>{const b=es.find(e=>e.textContent===t);if(!b)throw Error('key '+t);b.click();},t);
try {
 await page.goto(base,{waitUntil:'domcontentloaded',timeout:35000});
 await page.waitForSelector('#svcGrid .svc',{timeout:10000});
 const ids=await all('#svcGrid .svc');
 for(const id of ids){const i=errors.length;await open(id);const title=await raw('#work .panel-h');rec('mount '+id,'рабочая панель без исключения',title,Boolean(title)&&errors.length===i&&!(await raw('#work .err'))?.includes('Сервис не запустился'));}
 // User-facing keyboard and button clients, not direct calls to solver.
 await open('basic');
 for(const [input,expect] of [['2+3*4','14'],['(2+3)*4','20'],['50%','0.5'],['0.1+0.2','0.3'],['1/0','ошибка'],['0/0','ошибка']]){
   await key('AC').catch(async()=>{await key('C');});
   await page.$eval('body',e=>e.focus());
   for(const k of input)await page.keyboard.press(k);
   await enter();const got=await raw('#work .calc-main'); rec('basic '+input,expect,got,expect==='ошибка'?/ошиб/i.test(got??''):got===expect||got?.endsWith('= '+expect));
 }
 await open('conv');
 const conv=await all('#work .conv-chip');
 for(const id of conv){const i=errors.length;await tab(id);const t=await raw('#work .panel');rec('converter mount '+id,'панель открылась и не бросила исключение',t?.slice(-100),Boolean(t)&&i===errors.length);}
 await tab('length');
 const units=async (from,to)=>page.$$eval('#work select',(es,vs)=>{es[0].value=vs[0];es[1].value=vs[1];es[1].dispatchEvent(new Event('change'));},[from,to]);
 await units('km','m');
 for(const [v,w,ok] of [['1.5','1500',true],['1,5','1500',true],['1 000','1000000',true],['12abc','—',true]]){
   await opts('#work .conv-input',[v]);const got=await raw('#work .conv-output'); rec('length km→m '+v,w,got,got?.replace(/[\s\u00a0]/g,'')===w);
 }
 for(const [id,from,to,v,expected] of [['mass','kg','g','2.5',2500],['area','ha','m2','2',20000],['volume','m3','l','1.25',1250],['time','h','min','2.5',150],['speed','kmh','mps','72',20],['data','KiB','byte','1',1024],['data','KB','byte','1',1000],['energy','kWh','J','0.5',1800000]]){
   await tab(id); await units(from,to); await opts('#work .conv-input',[v]); const got=await raw('#work .conv-output');rec(id+' '+v+' '+from+'→'+to,String(expected),got,Number(got)===expected);
 }
 await tab('date');
 for(const zone of ['Europe/Moscow','America/Los_Angeles']){
   await page.emulateTimezone(zone);
   await opts(fld,['2024-02-28','2024-03-01','2024-02-28','1']);
   let dates=await page.$$eval('#work .out',os=>os.map(o=>o.innerText));
   rec('leap-year dates Feb 28→Mar 1 ('+zone+')','2 дня; +1 день даёт 29.02.2024',dates,/^2 дн/.test(dates[0])&&/29[.]02[.]2024/.test(dates[1]));
 }
 await page.emulateTimezone('Europe/Moscow');
 await tab('temp'); await opts('#work .conv-input',['-40']);rec('−40 C→F','−40',await raw('#work .conv-output'),/^[-−]40$/.test(await raw('#work .conv-output')));
 await page.$$eval('#work select',es=>{es[0].value='K';es[1].value='C';es[0].dispatchEvent(new Event('change'));});
 await opts('#work .conv-input',['-1']);rec('temperature −1 K','ошибка / —',await raw('#work .conv-output'),/ошиб|^—$/.test(await raw('#work .conv-output')));
 await tab('base');
 await math('base 255 (10→16)','FF',fld,['255','10','16'],/^FF\s/);
 await math('base 102 (2→10)','сообщение об ошибке',fld,['102','2','10'],/такой записи нет/);
 await math('base 9007199254740993 (10→10)','9007199254740993',fld,['9007199254740993','10','10'],/^9007199254740993\s/);
 await tab('discount');await math('discount 1000 by 20%','800; 200',fld,['1000','20'],/800[\s\S]*200/);
 await open('geo');
 const geo=await all('#work .conv-chip');for(const id of geo){const i=errors.length;await tab(id);const t=await raw('#work .panel');rec('geometry mount '+id,'панель открылась и не бросила исключение',t?.slice(-100),Boolean(t)&&i===errors.length);}
 await tab('problem');
 await click('#work #gp-no-trig');
 const problem=async input=>{
   await opts('#work .gp-input',[input]);
   await click('#work .gp-solve');
   await page.waitForFunction(()=>!document.querySelector('#work .gp-solve')?.disabled,{timeout:12000});
   return {answer:await raw('#work .gp-answer-val'),steps:await raw('#work .gp-steps'),warning:await raw('#work .gp-out .err')};
 };
 const elementary=await problem('В прямоугольном треугольнике ABC с прямым углом C гипотенуза AB = 10 см, угол A равен 30°. Найдите BC.');
 rec('geometry 30° no-trig UI','5 см; катет равен половине гипотенузы',elementary,
   /5\s*см/.test(elementary.answer||'')&&/катет|гипотенуз/.test(elementary.steps||'')&&!/\b(?:sin|cos|tan)\b|синус|косинус|тангенс/i.test(elementary.steps||''));
 const mixed=await problem('Длина прямоугольника 1 м, ширина 10 см. Найдите площадь в квадратных сантиметрах.');
 rec('geometry mixed units UI','1000 см²',mixed,/1000\s*см²/.test(mixed.answer||''));
 const impossible=await problem('Найдите периметр треугольника со сторонами 1, 2 и 4.');
 rec('geometry impossible triangle UI','ответа нет, треугольник не существует',impossible,!impossible.answer&&/не существует|несовмест|противореч/i.test(impossible.warning||''));
 await tab('triangle');
 await math('triangle 3,4,5','площадь 6, угол C 90°',fld,['3','4','5','','',''],/C°\s*90[\s\S]*площадь\s*6\b/);
 await math('triangle 1,2,3','не существует',fld,['1','2','3','','',''],/не существует|неравенство треугольника/);
 await math('triangle 3,4,5 + A=B=C=60°','отклонить противоречивые данные',fld,['3','4','5','60','60','60'],/не существует|противореч|несовмест/);
 await math('triangle SSA a=5,b=4,A=30°','одно решение: B≈23.578°, C≈126.422°',fld,['5','4','','30','',''],/B°\s*23\.578[\s\S]*C°\s*126\.421/);
 await math('triangle SSA a=4,b=5,A=30°','два решения: B≈38.682° / 141.318°',fld,['4','5','','30','',''],/два|141\.3/);
 await tab('quad'); await sub('square');
 await math('square side 5','площадь 25; периметр 20',fld,['5'],/площадь\s*25[\s\S]*периметр\s*20/);
 await math('square side −5','отклонить отрицательную сторону',fld,['-5'],/неверн|положитель|ошиб/);
 await tab('circle'); await math('circle radius 7','радиус 7; диаметр 14',fld,['7'],/радиус\s*7\s*диаметр\s*14/);
 await math('circle after deleting radius','нет предыдущего результата',fld,[''],/^(?:—|\s*)$/);
 await tab('poly'); await math('regular polygon 5.5 sides','отклонить дробное n',fld,['5.5','1'],/цел|ошиб/);
 await tab('coord');
 const coord=await page.$$eval('#work .out',os=>os.map(o=>o.innerText));
 rec('coordinate distance (0,0)–(3,4)','5; середина (1.5,2)',coord[0],/расстояние\s*5[\s\S]*середина x\s*1\.5[\s\S]*середина y\s*2/.test(coord[0]));
 rec('perpendicular vectors (1,0),(0,1)','90° и «перпендикулярны»',coord[1],/90[\s\S]*перпендикулярны/.test(coord[1]));
 await opts(fld,['0','0','3','4','0','0','0','1']);
 const zero=await page.$$eval('#work .out',os=>os[1].innerText);
 rec('angle from zero vector','явное сообщение об отсутствии угла',zero,/не определ/.test(zero));
 await open('more');
 for(const id of await all('#work .conv-chip')){await tab(id);for(const key of await all('#work .more-toolrow .geo-subchip')){const n=errors.length;await sub(key);const t=await page.$eval('#work .more-toolrow + div',e=>[e.childElementCount,e.innerText.slice(0,100)]).catch(()=>[0,null]); rec('specialized mount '+id+'/'+key,'рабочая панель',t,t[0]>0&&n===errors.length);}}
 await tab('other');await sub('fractions');
 await math('fraction 1/2+1/3','5/6',fld,['1/2','1/3'],/5[\s\S]*6/);
 await math('fractions pasted spaces and minus','−1/4',fld,['−1 / 2','+1 / 4'],/^-1\/4/);
 await math('fractions repeating decimal explicitly marked','1/3; десятичная запись приближённая',fld,['1/3','0'],/^1\/3[\s\S]*≈/);
 await math('fractions large integers stay exact','9007199254740993',fld,['9007199254740992','1'],/^9007199254740993/);
 await math('fractions zero denominator','знаменатель не может быть нулём',fld,['1/0','1'],/знаменател.*нул/i);
 await sub('proportion');
 await math('proportion exact rational','x=2/3',fld,['3','2','1',''],/^x = 2\/3/);
 await math('proportion zero found denominator rejected','решений нет',fld,['1','5','0',''],/решений нет/i);
 await math('proportion non-unique denominator','любое x, кроме нуля',fld,['0','5','0',''],/любое.*кроме нуля/);
 await math('proportion given zero denominator','знаменатель не может быть нулём',fld,['3','0','1',''],/знаменател.*нул/i);
 await math('proportion invalid value is not a blank field','некорректное число',fld,['3','2','1','ошибка'],/некоррект|число/);
 await math('proportion all terms exact verification','пропорция верна',fld,['0.1','0.3','1','3'],/пропорция верна/i);
 await sub('percent');
 const percent=async(i,values,expect,pattern)=>{
   const blocks=await page.$$('#work .conv-block');
   await opts('#work .conv-block input',Array.from({length:10},(_,k)=>k<2*i||k>=2*i+2?null:values[k-2*i]));
   const got=await blocks[i].$eval('.out',e=>e.innerText);
   rec('percent '+expect,expect,got,pattern.test(got));
 };
 await percent(0,['0.1','1500'],'точно 1.5',/^1[.,]5$/);
 await percent(1,['1','3'],'100/3 %; приближение помечено',/100\/3[\s\S]*≈/);
 await percent(1,['1','0'],'нулевое целое не допускается',/не определ/i);
 await percent(2,['0','0'],'любое число при нуле и нуле',/любое число/i);
 await percent(3,['-100','-50'],'+50 % относительно модуля',/^\+50 %\s[\s\S]*модул/i);
 await sub('round');
 await math('round decimal half 1.005','1.01',fld,['1.005','2'],/^1[.,]01/);
 await math('round negative half −1.25','−1.3',fld,['−1,25','1'],/^[-−]1[.,]3/);
 await math('round invalid junk','некорректное число',fld,['12abc','1'],/некоррект|введите корректное число/i);
 await math('round invalid fractional digits','число знаков целое',fld,['1.005','1.5'],/цел/i);
 await math('round preserves large integer','9007199254740993',fld,['9007199254740993','0'],/^9007199254740993/);
 await tab('combin');await sub('bayes');
 await math('Bayes inputs 0.5,0.8,0.2','P(A|B)=0.8, P(B)=0.5',fld,['0.5','0.8','0.2'],/P\(A\|B\)\s*0\.8\s*P\(B\)[\s\S]*0\.5/);
 await math('Bayes rejects probability >1','отклонить вероятность вне [0;1]',fld,['1.2','0.9','0.05'],/от 0 до 1|ошиб/);
 await tab('sequences');await sub('arithseq');
 await math('arithmetic progression n=−2','отклонить отрицательный номер',fld,['2','3','-2'],/натураль|положитель|неотриц|ошиб/);
 const sv=async(cat,t)=>{await tab(cat);await sub(t);};
 await sv('other','basecalc');await math('more base 102 (2→10)','отклонить запись',fld,['102','2','10'],/такой записи нет/);
 await math('more base 9007199254740993 (10→10)','сохранить все цифры',fld,['9007199254740993','10','10'],/^9007199254740993/);
 await sv('linalg','matops');
 const matOp=async op=>page.$eval('#work select:nth-of-type(2)',(e,x)=>{e.value=x;e.dispatchEvent(new Event('change',{bubbles:true}));},op);
 await opts('#work .matrix-cell',['1e-9','0','0','1e-9','2','0','0','2']);
 await matOp('invA');
 let mat=await raw(out);
 rec('matrix op change retains cells and inverts small matrix','diag(10⁹,10⁹), A not reset',mat,/^1000000000\s+0\s+0\s+1000000000$/.test(mat??''));
 await math('matrix invalid cell not zero','явная ошибка ячейки', '#work .matrix-cell',['oops','0','0','1'],/ячейк|число/i);
 await math('single matrix ignores B and catches exact singularity','вырождена', '#work .matrix-cell',['1/3','1/3','2/3','2/3'],/вырождена/i);
 await matOp('detA');
 await math('matrix exact decimal determinant','0.000000000000000002', '#work .matrix-cell',['1e-9','0','0','2e-9'],/^0[.]000000000000000002$|^1\/500000000000000000$/);
 await sv('linalg','eigen');
 await math('eigen tiny root survives subtraction','λ₂≈1e-16', '#work .matrix-cell',['1','0','0','1e-16'],/λ₂\s+1e-16/);
 await math('eigen no real eigenvalues','нет действительных', '#work .matrix-cell',['0','-1','1','0'],/нет действительных/i);
 await sv('numtheory','gcdlcm');await math('GCD/LCM 18,24','НОД=6, НОК=72',fld,['18','24'],/6[\s\S]*72/);
 await sv('numtheory','factorize');await math('factorize 84','2²·3·7',fld,['84'],/2[\s\S]*3[\s\S]*7/);
 await sv('other','basearith');
 await math('base arithmetic rejects fractional radix','основание целое',fld,['101','1','2.5'],/цел.*числ/i);
 await page.$eval('#work select',e=>{e.value='/';e.dispatchEvent(new Event('change',{bubbles:true}));});
 await math('base arithmetic Euclidean remainder','−7 = 3·(−3) + 2',fld,['-7','3','10'],/^-3[\s\S]*остаток 2/);
 await sv('calc2','nthderiv');
 await math('nth derivative rejects a fractional order','порядок целый',fld,['2.1'],/цел.*порядок/i);
 await sv('numtheory','prime');await math('prime 97','простое',fld,['97'],/простое/);
 await math('prime 91','составное',fld,['91'],/составное/);
 await sv('numtheory','modarith');await math('−1 mod 5','нормализованный остаток 4',fld,['-1','1','5'],/a mod m\s*4/);
 await math('0 mod 5','0',fld,['0','1','5'],/a mod m\s*0/);
 await math('modular exact large integer','9007199254740993 mod 3 = 0',fld,['9007199254740993','1','3'],/a mod m\s*0/);
 await math('modular inverse modulo 1','отсутствует при m=1',fld,['7','2','1'],/не определён при m = 1/);
 await sv('numtheory','prime');
 await math('one is neither prime nor composite','явная классификация 1',fld,['1'],/ни простое.*ни составное/i);
 await math('prime check rejects a fractional number','сообщение о целом числе',fld,['7.3'],/цел.*числ/i);
 await math('large integer prime stays exact','2305843009213693951 — простое',fld,['2305843009213693951'],/^2305843009213693951.*простое/i);
 await sv('numtheory','factorize');
 await math('negative factorization keeps minus unit','−60 = −1 × 2 × 2 × 3 × 5',fld,['−60'],/^-60\s*=\s*-1\s*×\s*2\s*×\s*2\s*×\s*3\s*×\s*5/);
 await math('zero factorization is undefined','0 нельзя разложить',fld,['0'],/ноль|0.*не/i);
 await math('factorization rejects a fractional number','сообщение о целом числе',fld,['60.2'],/цел.*числ/i);
 await sv('numtheory','divisors');
 await math('positive divisors of 28','1,2,4,7,14,28; совершенное',fld,['28'],/1, 2, 4, 7, 14, 28[\s\S]*совершенное/i);
 await sv('random','dice');
 await math('dice rejects fractional number of rolls','целое число кубиков',fld,['2.5','6'],/цел.*числ.*кубик/i);
 await math('dice rejects fractional number of sides','целое число граней',fld,['2','6.5'],/цел.*числ.*гран/i);
 await sv('random','coin');
 await math('coin rejects fractional number of flips','целое число подбрасываний',fld,['1.5'],/цел.*числ.*подбрасыван/i);
 await sv('random','shuffle');
 await opts('#work textarea',['А, Б, В']);
 await math('sample larger than the source reports input error','не больше 3',fld,['4'],/не больше 3/i);
 await math('sample count cannot be silently rounded','сообщение о целом количестве',fld,['1.5'],/цел.*числ/i);
 await sv('combin','combinatorics');await math('combinatorics 5,2','P=120,A=20,C=10',fld,['5','2'],/120[\s\S]*20[\s\S]*10/);
 await sv('combin','binomprob');await math('binomial n=2,k=1,p=0.5','0.5',fld,['2','1','0.5'],/0[.]5/);
 await sv('stats','descstats');
 await math('stats data 1,2,3','n=3, среднее=2, медиана=2','#work textarea',['1; 2; 3'],/n\s*3[\s\S]*среднее\s*2[\s\S]*медиана\s*2/);
 await math('stats decimal comma data 1,5;2,5','n=2, среднее=2','#work textarea',['1,5; 2,5'],/n\s*2[\s\S]*среднее\s*2/);
 await math('stats one observation','среднее 7 и дисперсия 0','#work textarea',['7'],/среднее\s*7[\s\S]*дисперсия[^\n]*\s*0/);
 await sv('stats','regression');
 await math('regression constant x','невозможно определить наклон','#work textarea',['5; 5; 5','1; 2; 3'],/одинаков|наклон/i);
 await math('regression constant y','y=7, корреляция не определена','#work textarea',['1; 2; 3','7; 7; 7'],/y = 7\s+[\s\S]*корреляция не определена/i);
 await math('regression line with negative slope','y = 5 − 2x','#work textarea',['1; 2; 3','3; 1; -1'],/y = 5 [−-] 2x/);
 await sv('stats','normaldist');
 await math('normal extreme right tail remains nonzero','P(X > 10) ≈ 7.619853e-24',fld,['0','1','10'],/> x\)\s*7[.]61985\d*e-24/);
 await math('normal centered symmetry','P=0.5 с обеих сторон',fld,['2','3','2'],/≤ x\)\s*0[.]5[\s\S]*> x\)\s*0[.]5/);
 await sv('combin','binomprob');
 await math('binomial underflow not exact zero','положительная вероятность ниже диапазона',fld,['1000','1000','0.01'],/ниже.*диапазона/i);
 await math('binomial impossible exact zero','0',fld,['5','3','0'],/P\(X=k\)\s*0$/);
 await math('binomial large central point','≈0.00025231325',fld,['10000000','5000000','0.5'],/0[.]0002523132/);
 await sv('random','randrange');
 await math('random interval contains no integers','нет целых чисел',fld,['0.1','0.9'],/нет целых/i);
 await sv('sequences','geomseq');await math('geometric sequence 2,3,4','a₄=54,S₄=80',fld,['2','3','4'],/54[\s\S]*80/);
 await sv('sequences','fib');await math('Fibonacci F₁₀','55',fld,['10'],/55/);
 await sv('calc2','integral');
 await math('integral x² on [0,1]','≈1/3',fld,['0','1'],/0[.]333333/);
 await expr('1/(x-0.12345)');
 await math('integral with interior pole','нет надёжного конечного результата',fld,['0','1'],/не определ|не удалось|разрыв/);
 await expr('sqrt(x)');
 await math('integral sqrt(x) reversed','≈−2/3',fld,['1','0'],/[-−]0[.]666666/);
 await sv('calc2','series');
 await expr('1/n');
 await math('infinite harmonic series','частичная сумма, сходимость не определена',fld,['1','inf'],/частичная сумма[\s\S]*сходимость не определена/i);
 await expr('(1+cos(pi*n))/2');
 await math('infinite alternating zeros','частичная сумма 100000, не остановиться на нуле',fld,['1','inf'],/частичная сумма[\s\S]*100000[\s\S]*сходимость не определена/i);
 await expr('n');
 await math('finite series 1..5','15',fld,['1','5'],/сумма[\s\S]*15/);
 await math('finite series with fractional bound','требуются целые границы',fld,['1.5','5'],/цел/);
 await opts(fld,['1','inf']);
 const wasBusy=(await raw('#work .num-busy'))!==null;
 await opts(fld,['1','2']);
 await sleep(350);
 const recalc=await raw(out);
 rec('series cancels outdated work','сразу начать фоновую сумму, но смена диапазона оставляет 3',recalc,
   wasBusy&&/^сумма \(2 членов\)\s*3$/.test(recalc??''));
 await sv('ode','euler');
 await expr('1');
 await math('Euler last short step forward','y(1)≈1, 4 шага',fld,['0','0','1','0.3'],/y\(1\) ≈\s*1\s*шагов\s*4/);
 await math('Euler last short step backward','y(0)≈0, 4 шага',fld,['1','1','0','0.3'],/y\(0\) ≈\s*0\s*шагов\s*4/);
 await sv('numtheory','crt');
 await math('CRT exact large modulus','1234567890123456789 mod 999993500012869992953',fld,['5557896','9999991','5760131','9999973','720891','9999971'],/1234567890123456789.*999993500012869992953/);
 await math('CRT consistent non-coprime','x≡10 mod 12',fld,['2','4','4','6','0','1'],/≡ 10.*mod 12/);
 await math('CRT inconsistent','решений нет',fld,['1','4','2','6','0','1'],/решений нет/);
 await sv('calc2','limit');await expr('1/x^2');
 await opts(fld,['0']);const limit=await raw(out);
 rec('limit 1/x² at 0 (explicit)','+∞ с обеих сторон; не конечное число',limit,/∞|бесконеч/.test(limit??''));
 await sv('calc2','taylor');
 await expr('x+2');
 await math('Taylor degree zero is a constant','2, порядок 0',fld,['0','0'],/^2\s+[\s\S]*порядка 0/);
 await expr('1/x');
 await math('Taylor pole at expansion point','коэффициент не определён',fld,['0','2'],/не определ/i);
 await open('plot');await page.waitForSelector('#work iframe',{timeout:6000}).catch(()=>null);
 const got=await raw(out);
 rec('plot x²−2', 'корни −1.414214; 1.414214',got,/[-−]1\.41421[\s\S]*1\.41421/.test(got??''));
 await expr('(x-0.03)^2+0.000000000001');await sleep(150);
 const near=await raw(out);
 rec('plot near-zero minimum (x−0.03)²+10⁻¹²','нулей нет',near,/не найдены/.test(near?.split('экстремумы')[0]??''));
 await expr('x^2=4');await sleep(150);
 const eq=await raw(out);
 rec('plot equation x²=4','оба пересечения −2 и 2',eq,/[-−]2/.test(eq??'')&&/[,;\n( ]2\b/.test(eq??''));
 await expr('x^2=');await sleep(150);
 const bad=await raw(out);
 rec('plot unfinished equation x²=','понятное сообщение',bad,/пустая|не удалось/.test(bad??''));
 const mm=await page.$$eval('#work [contenteditable],#work .mfld',es=>es.map(e=>[e.tagName,e.className,e.outerHTML.slice(0,140)]));
 rec('plot visual status','canvas / SVG',await page.$eval('#work',e=>[e.querySelectorAll('canvas').length,e.querySelectorAll('svg').length,e.querySelector('.gms-stage')?.innerText]),await page.$eval('#work',e=>!!e.querySelector('.gms-stage canvas,.gms-stage iframe')));
 rec('plot field DOM','редактируемое формульное поле',mm,mm.length>0);
 await expr('(x-0.032)^2');await sleep(150);
 const tangent=await raw(out);
 rec('plot exact tangent (x−0.032)²','корень 0.032',tangent,/корни\s*0[.]032/.test(tangent??''));

 if(mobile){
   await page.tap('#svcGrid .svc[data-id="basic"]');
   async function tapCalc(t){const buttons=await page.$$('#work .calc-pad:not(.calc-pad-adv) .calc-key');for(const b of buttons){if(await b.evaluate(e=>e.textContent)===t){await b.tap();return;}}throw Error('missing touch key '+t);}
   for(const key of ['C','7','×','8','=']) await tapCalc(key);
   await sleep(550);const tap=await raw('#work .calc-main');
   rec('touch 7 × 8 =', '56',tap,tap==='56');
 }
 if(base.includes('127.0.0.1')){
   const acceptPhoto=async()=>page.$eval('#work input[type=file]',async input=>{
     const c=document.createElement('canvas');c.width=80;c.height=32;
     const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,80,32);ctx.fillStyle='black';ctx.font='14px sans-serif';ctx.fillText('2 + 3',5,20);
     const png=await new Promise(resolve=>c.toBlob(resolve,'image/png'));
     const transfer=new DataTransfer();transfer.items.add(new File([png],'sample.png',{type:'image/png'}));
     input.files=transfer.files;input.dispatchEvent(new Event('change',{bubbles:true}));
   });
   await open('calc');
   await page.evaluate(()=>{window.Auth={authHeader:async()=>({Authorization:'Bearer offline-regression-fixture'})};});
   mockPlan.push({data:{text:'№ 1. $2+3$\n---\n№ 2. $7-2$\n---\n№ 3. $\\sqrt{16}$'}});
   await acceptPhoto();
   await page.waitForFunction(()=>document.querySelectorAll('#work .alg-photo-item').length===3,{timeout:12000});
   const a=await page.$$eval('#work .alg-photo-item .alg-answer-big',nodes=>nodes.map(x=>x.querySelector('annotation')?.textContent||x.innerText));
   rec('OCR algebra mock: several exercises stay distinct','5,5,4 and JPEG request',a,
     a.join(',')==='5,5,4'&&mockObserved.some(x=>x.task==='ocr'&&x.mode==='algebra'&&x.jpeg));
   await open('geo');await tab('problem');
   mockPlan.push({data:{text:'Длина прямоугольника 1 м, ширина 10 см. Найдите площадь в квадратных сантиметрах.'}});
   await acceptPhoto();
   await page.waitForFunction(()=>document.querySelector('#work .gp-answer-val')?.innerText.includes('1000'),{timeout:12000});
   const g=await raw('#work .gp-answer-val');
   rec('OCR geometry mock: recognized text goes to local solver','1000 см² and JPEG request',g,
     /1000\s*см²/.test(g??'')&&mockObserved.some(x=>x.task==='ocr'&&x.mode==='geometry'&&x.jpeg));
   mockPlan.push({status:429,data:{error:'Лимит распознавания исчерпан'}});
   await acceptPhoto();
   await page.waitForFunction(()=>!document.querySelector('#work .gp-photo-btn')?.disabled&&document.querySelector('#work .gp-status')?.textContent.includes('Лимит'),{timeout:12000});
   const status=await raw('#work .gp-status');
   rec('OCR mock: rate limit surfaces and unlocks retry','понятное сообщение и кнопка снова доступна',status,/лимит распознавания/i.test(status??''));
   const previous=mockObserved.length;
   await page.evaluate(()=>{window.Auth={authHeader:async()=>({})};});
   await acceptPhoto();
   await page.waitForFunction(()=>!document.querySelector('#work .gp-photo-btn')?.disabled&&document.querySelector('#work .gp-status')?.textContent.includes('Войдите'),{timeout:12000});
   const signedOut=await raw('#work .gp-status');
   rec('OCR signed-out: no upload before sign-in','сообщение о входе, ни одного нового запроса',signedOut,
      /войдите в аккаунт/i.test(signedOut??'')&&mockObserved.length===previous);
 }
 rec('horizontal overflow', 'scrollWidth ≤ viewport',await page.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]),await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
} catch(e){rec('HARNESS','завершить',e.stack,false);}
finally{fs.writeFileSync(process.env.MFA_RESULT||'/tmp/mfa-catalog.json',JSON.stringify({base,mobile,errors,requests,rows},null,2));await browser.close(); if(rows.some(x=>!x.pass)) process.exitCode=1;}
