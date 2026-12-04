/* Exact arithmetic for the decimal, fractions, percentage and proportion tools. */
(function (root, factory) {
  'use strict';
  var api=factory();
  if (typeof module==='object' && module.exports) module.exports=api;
  else root.MFSchool=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  var maxDigits=200, maxExponent=300;
  function abs(n){return n<0n?-n:n;}
  function gcd(a,b){a=abs(a);b=abs(b);while(b){var t=a%b;a=b;b=t;}return a;}
  function rational(n,d){
    if(!d)return null;
    var g=gcd(n,d); if(d<0n)g=-g;
    return {n:n/g,d:d/g};
  }
  function integer(raw){
    raw=normalize(raw);
    if(!/^[+-]?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(raw)) return null;
    var s=raw.replace(/[ \u00a0\u202f]/g,'');
    return s.replace(/^[+-]/,'').length<=maxDigits?BigInt(s):null;
  }
  function normalize(raw){return String(raw).trim().replace(/−/g,'-');}
  function decimal(raw){
    var str=normalize(raw);
    if(!str||str.length>maxDigits*2+20)return null;
    var m=str.match(/^([+-]?)(\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)?(?:[.,](\d*))?(?:e([+-]?\d{1,3}))?$/i);
    if(!m||!(m[2]||m[3]))return null;
    var whole=(m[2]||'0').replace(/[ \u00a0\u202f]/g,''), frac=m[3]||'', exp=+(m[4]||0);
    if(whole.length+frac.length>maxDigits||Math.abs(exp)>maxExponent)return null;
    var numerator=BigInt(whole+frac)*(m[1]==='-'?-1n:1n);
    var scale=frac.length-exp;
    return scale<0?rational(numerator*10n**BigInt(-scale),1n):rational(numerator,10n**BigInt(scale));
  }
  function fraction(raw) {
    var s=normalize(raw);
    if(!s||s.length>maxDigits*3+20) return {error:'syntax'};
    s=s.replace(/⁄/g,'/').replace(/\s*\/\s*/g,'/');
    if(s.indexOf('/')<0){
      var dec=decimal(s);
      return dec?{value:dec}:{error:'syntax'};
    }
    var mixed=s.match(/^([+-]?)(\d+)[ \u00a0\u202f]+(\d+)\/(\d+)$/);
    if(mixed){
      var whole=integer(mixed[2]), top=integer(mixed[3]), bottom=integer(mixed[4]);
      if(whole===null||top===null||bottom===null)return {error:'syntax'};
      if(!bottom)return {error:'zero'};
      return {value:rational((mixed[1]==='-'?-1n:1n)*(whole*bottom+top),bottom)};
    }
    var halves=s.split('/');
    if(halves.length!==2)return {error:'syntax'};
    var n=integer(halves[0]),d=integer(halves[1]);
    if(n===null||d===null)return {error:'syntax'};
    return d?{value:rational(n,d)}:{error:'zero'};
  }
  function operate(a,b,op){
    if(op==='+')return rational(a.n*b.d+b.n*a.d,a.d*b.d);
    if(op==='-')return rational(a.n*b.d-b.n*a.d,a.d*b.d);
    if(op==='*')return rational(a.n*b.n,a.d*b.d);
    if(op==='/')return rational(a.n*b.d,a.d*b.n);
    return null;
  }
  function fractionText(r){return r.d===1n?String(r.n):r.n+'/'+r.d;}
  function decimalText(r,places){
    var u=abs(r.n), v=r.d, digits='', rem=u%v, head=(r.n<0n?'-':'')+u/v;
    for(var i=0;i<places&&rem;i++){
      rem*=10n;digits+=rem/v;rem%=v;
    }
    return {text:head+(digits?'.'+digits:'')+(rem?'…':''),exact:rem===0n};
  }
  function exactText(r){var d=decimalText(r,12);return d.exact?d.text:fractionText(r);}
  // a / b = c / x. Zero denominators are excluded even when both
  // cross-products vanish. The unknown is represented by an actual blank.
  function proportion(v){
    if((v[1]&&v[1].n===0n)||(v[3]&&v[3].n===0n))return {kind:'denominator'};
    var blank=[];v.forEach(function(x,i){if(x===null)blank.push(i);});
    if(blank.length>1)return {kind:'incomplete'};
    var k=blank[0],a=v[0],b=v[1],c=v[2],x=v[3];
    if(k===undefined)return {kind:operate(operate(a,x,'*'),operate(b,c,'*'),'-').n===0n?'true':'false'};
    var coefficient=[x,c,b,a][k], left=k===0||k===3;
    var rhs=left?operate(b,c,'*'):operate(a,x,'*');
    if(coefficient.n===0n)return {kind:rhs.n===0n?'any':'none',index:k,nonzero:k===1||k===3};
    var result=operate(rhs,coefficient,'/');
    if((k===1||k===3)&&result.n===0n)return {kind:'none'};
    return {kind:'value',index:k,value:result};
  }
  function fixed(n,digits){
    var s=String(abs(n));
    if(digits)s=s.padStart(digits+1,'0').slice(0,-digits)+'.'+s.padStart(digits+1,'0').slice(-digits);
    return (n<0n?'-':'')+s;
  }
  function quantize(r,digits,mode){
    var unit=10n**BigInt(Math.abs(digits));
    var scaled=digits>=0?r.n*unit:r.n, dem=digits>=0?r.d:r.d*unit;
    var base=scaled/dem, rem=scaled%dem, sign=scaled<0n?-1n:1n;
    if(rem&&((mode==='nearest'&&abs(rem)*2n>=dem)||(mode==='floor'&&sign<0n)||(mode==='ceil'&&sign>0n)))base+=sign;
    return base;
  }
  function scientific(r,places){
    if(!r.n)return {coefficient:fixed(0n,places),exponent:0};
    var a=abs(r.n), d=r.d, e=String(a).length-String(d).length;
    var scale=10n**BigInt(Math.abs(e));
    if(e>=0?a<d*scale:a*scale<d)e--;
    var mantissa=quantize(r,places-e,'nearest');
    if(abs(mantissa)>=10n**BigInt(places+1)){mantissa/=10n;e++;}
    return {coefficient:fixed(mantissa,places),exponent:e};
  }
  function rounding(r,digits){
    if(!Number.isInteger(digits)||digits<0||digits>15)return null;
    var values={};
    ['nearest','floor','ceil','trunc'].forEach(function(mode){values[mode]=fixed(quantize(r,digits,mode),digits);});
    values.significant=scientific(r,Math.max(1,digits)-1);
    values.standard=scientific(r,digits);
    return values;
  }
  function matrix(A,B,op){
    var n=A.length, zero=rational(0n,1n), one=rational(1n,1n);
    if(op==='trA')return {cells:A[0].map(function(_,j){return A.map(function(row){return row[j];});})};
    if(op==='add'||op==='sub')return {cells:A.map(function(row,i){
      return row.map(function(x,j){return operate(x,B[i][j],op==='add'?'+':'-');});
    })};
    if(op==='mul')return {cells:A.map(function(row){
      return B[0].map(function(_,j){return row.reduce(function(acc,x,k){return operate(acc,operate(x,B[k][j],'*'),'+');},zero);});
    })};
    var rows=A.map(function(row,i){return op==='invA'?row.concat(row.map(function(_,j){return i===j?one:zero;})):row.slice();});
    var det=one;
    for(var col=0;col<n;col++){
      var pivot=col;
      while(pivot<n&&!rows[pivot][col].n)pivot++;
      if(pivot===n)return op==='invA'?{error:'singular'}:{determinant:zero};
      if(pivot!==col){var swap=rows[pivot];rows[pivot]=rows[col];rows[col]=swap;det=rational(-det.n,det.d);}
      var lead=rows[col][col];det=operate(det,lead,'*');
      rows[col]=rows[col].map(function(x){return operate(x,lead,'/');});
      for(var i=op==='invA'?0:col+1;i<n;i++){
        if(i===col||!rows[i][col].n)continue;
        var factor=rows[i][col];
        rows[i]=rows[i].map(function(x,j){return operate(x,operate(factor,rows[col][j],'*'),'-');});
      }
    }
    return op==='invA'?{cells:rows.map(function(row){return row.slice(n);})}:{determinant:det};
  }
  function number(r){
    var s=scientific(r,16);
    return Number(s.coefficient+'e'+s.exponent);
  }
  function eigen2(A){
    var trace=operate(A[0][0],A[1][1],'+'), det=matrix(A,null,'detA').determinant;
    var D=operate(operate(trace,trace,'*'),operate(rational(4n,1n),det,'*'),'-');
    if(D.n<0n)return {error:'complex'};
    var t=number(trace);
    var scaled=scientific(D,16), halfExp=Math.floor(scaled.exponent/2);
    var squareRoot=Math.sqrt(Number(scaled.coefficient)*10**(scaled.exponent-2*halfExp))*10**halfExp;
    var q=t/2+(t<0?-1:1)*squareRoot/2, qR=Number.isFinite(q)&&q!==0?decimal(q):null;
    var other=qR?number(operate(det,qR,'/')):t/2-(t<0?-1:1)*squareRoot/2;
    if(!Number.isFinite(q)||!Number.isFinite(other)||(!q&&!!det.n)||(!other&&!!det.n))return {error:'range'};
    return {values:[Math.max(q,other),Math.min(q,other)],trace:trace,determinant:det};
  }
  function mod(n,m){var r=n%m;return r<0n?r+m:r;}
  function powerMod(a,e,m){
    var base=mod(a,m), ans=1n%m;
    while(e){if(e&1n)ans=ans*base%m;e>>=1n;if(e)base=base*base%m;}
    return ans;
  }
  function modular(a,e,m){
    if(m<1n||e<0n)return {error:'range'};
    var residue=mod(a,m), inverse=null;
    if(m>1n){
      var x=m,y=residue,u=0n,v=1n;
      while(y){var div=x/y,r=x%y,t=u-div*v;x=y;y=r;u=v;v=t;}
      if(x===1n)inverse=mod(u,m);
    }
    return {residue:residue,power:powerMod(residue,e,m),inverse:inverse};
  }
  var maxPrime=(1n<<64n)-1n;
  function isPrime64(n){
    if(n<2n)return false;
    if(n>maxPrime)return null;
    var small=[2n,3n,5n,7n,11n,13n,17n,19n,23n,29n,31n,37n];
    for(var i=0;i<small.length;i++)if(n%small[i]===0n)return n===small[i];
    var d=n-1n,s=0;
    while((d&1n)===0n){d>>=1n;s++;}
    // This finite witness set is deterministic on 0 <= n < 2^64.
    var witnesses=[2n,325n,9375n,28178n,450775n,9780504n,1795265022n];
    for(var w of witnesses){
      if(w%n===0n)continue;
      var x=powerMod(w,d,n),pass=x===1n||x===n-1n;
      for(var r=1;r<s&&!pass;r++){x=x*x%n;if(x===n-1n)pass=true;}
      if(!pass)return false;
    }
    return true;
  }
  function factorize(n){
    var max=1000000000000n, out=[];
    if(n===0n)return {error:'zero'};
    if(abs(n)>max)return {error:'range'};
    // Under the explicit 10^12 bound, all trials and products d*d
    // are safe integers; avoid a trial loop on unchecked input.
    var k=Number(abs(n));
    function pull(f){while(k%f===0){out.push(f);k/=f;}}
    if(k>1){
      pull(2);pull(3);
      for(var d=5;d*d<=k;d+=6){pull(d);pull(d+2);}
      if(k>1)out.push(k);
    }
    return {negative:n<0n,factors:out};
  }
  function divisors(n){
    if(n<1n)return {error:'range'};
    var r=factorize(n);
    if(r.error)return r;
    var values=[1n], i=0;
    while(i<r.factors.length){
      var base=BigInt(r.factors[i]), power=1n, prev=values.slice();
      do{power*=base;prev.forEach(function(x){values.push(x*power);});i++;}
      while(i<r.factors.length&&base===BigInt(r.factors[i]));
    }
    values.sort(function(a,b){return a<b?-1:a>b?1:0;});
    var sum=values.reduce(function(s,x){return s+x;},0n);
    return {values:values,sum:sum,properSum:sum-n};
  }
  return {gcd:gcd,rational:rational,decimal:decimal,fraction:fraction,operate:operate,
    fractionText:fractionText,decimalText:decimalText,exactText:exactText,proportion:proportion,rounding:rounding,
    integer:integer,matrix:matrix,eigen2:eigen2,
    modular:modular,isPrime64:isPrime64,factorize:factorize,divisors:divisors};
});
