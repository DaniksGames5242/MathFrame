/* Numerically stable helpers for the mini-services statistics and probability UI. */
(function(root,factory){
  'use strict';
  var api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MFAnalytics=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  function sum(values){
    var s=0,c=0;
    for(var i=0;i<values.length;i++){
      var v=values[i],t=s+v;
      c+=Math.abs(s)>=Math.abs(v)?(s-t)+v:(v-t)+s;
      s=t;
    }
    return s+c;
  }
  function centered(values){
    var origin=values[0], diffs=values.map(function(x){return x-origin;});
    var clipped=diffs.some(function(x){return !Number.isFinite(x);});
    var divisor=1;
    if(clipped){
      divisor=values.reduce(function(m,x){return Math.max(m,Math.abs(x));},1);
      origin/=divisor;
      diffs=values.map(function(x){return x/divisor-origin;});
    }
    var scale=diffs.reduce(function(m,x){return Math.max(m,Math.abs(x));},0);
    if(!scale)return {mean:values[0],delta:diffs,scale:0,variance:0,origin:values[0],offset:0};
    var scaled=diffs.map(function(x){return x/scale;});
    var mid=sum(scaled)/values.length, delta=scaled.map(function(x){return x-mid;});
    var normalizedVariance=sum(delta.map(function(x){return x*x;}))/values.length;
    var offset=mid*scale, mean=(origin+offset)*divisor;
    var sd=Math.sqrt(normalizedVariance)*scale*divisor;
    return {mean:mean,delta:delta,scale:scale*divisor,variance:sd*sd,sd:sd,
      normalizedVariance:normalizedVariance,unit:scale,divisor:divisor,origin:values[0],offset:offset*divisor};
  }
  function describe(values){
    if(!values.length||!values.every(Number.isFinite))return {error:'input'};
    var data=centered(values), sorted=values.slice().sort(function(a,b){return a-b;}), mid=Math.floor(values.length/2);
    var low=sorted[Math.max(0,mid-1)], high=sorted[mid], diff=high-low;
    var median=values.length%2?high:Number.isFinite(diff)?low+diff/2:low/2+high/2;
    return {mean:data.mean,median:median,min:sorted[0],max:sorted[sorted.length-1],variance:data.variance,sd:data.sd||0};
  }
  function fitLinear(xs,ys){
    if(xs.length<2||xs.length!==ys.length||!xs.every(Number.isFinite)||!ys.every(Number.isFinite))return {error:'input'};
    var x=centered(xs), y=centered(ys);
    if(!x.scale)return {error:'constantX'};
    if(!y.scale)return {intercept:y.mean,slope:0,r:null};
    var cov=sum(x.delta.map(function(v,i){return v*y.delta[i];}))/xs.length;
    var scaled=cov/x.normalizedVariance;
    var ratio=(y.unit/x.unit)*(y.divisor/x.divisor);
    var slope=cov===0?0:scaled*ratio;
    var intercept=(y.origin-slope*x.origin)+(y.offset-slope*x.offset);
    if(!Number.isFinite(slope)||!Number.isFinite(intercept)||(cov!==0&&slope===0))return {error:'range'};
    var r=cov/(Math.sqrt(x.normalizedVariance)*Math.sqrt(y.normalizedVariance));
    return {intercept:intercept,slope:slope,r:Math.max(-1,Math.min(1,r))};
  }
  // Standard normal tails via the regularized gamma function Q(1/2,z²/2).
  // Compute the smaller tail directly; 1-CDF rounds to zero well before 10σ.
  function normalProbabilities(z){
    if(Number.isNaN(z))return {error:'input'};
    if(z===0)return {left:.5,right:.5};
    var t=z*z/2, half=.5, Q;
    if(!Number.isFinite(t)||t>750)Q=0;
    else {
      var logFactor=-t+half*Math.log(t)-Math.log(Math.PI)/2;
      if(t<1.5){
        var term=1/half, total=term;
        for(var j=1;j<160;j++){term*=t/(half+j);total+=term;if(Math.abs(term)<=Math.abs(total)*1e-16)break;}
        Q=1-total*Math.exp(logFactor);
      } else {
        var b=t+1-half, floor=1e-300, c=1/floor, d=1/b, h=d;
        for(var n=1;n<160;n++){
          var an=-n*(n-half);b+=2;
          d=an*d+b;if(Math.abs(d)<floor)d=floor;
          c=b+an/c;if(Math.abs(c)<floor)c=floor;
          d=1/d;var factor=d*c;h*=factor;
          if(Math.abs(factor-1)<4*Number.EPSILON)break;
        }
        Q=Math.exp(logFactor+Math.log(h));
      }
    }
    var tail=Math.max(0,Math.min(.5,Q/2));
    return z<0?{left:tail,right:1-tail}:{left:1-tail,right:tail};
  }
  function logFactorial(n){
    if(n<32){var r=0;for(var i=2;i<=n;i++)r+=Math.log(i);return r;}
    return (n+.5)*Math.log(n)-n+.5*Math.log(2*Math.PI)+1/(12*n)-1/(360*n**3)+1/(1260*n**5);
  }
  function logChoose(n,k){
    var r=0, m=Math.min(k,n-k);
    if(m<32){for(var i=1;i<=m;i++)r+=Math.log((n-m+i)/i);return r;}
    return logFactorial(n)-logFactorial(k)-logFactorial(n-k);
  }
  function binomial(n,k,p){
    if(!Number.isSafeInteger(n)||!Number.isSafeInteger(k)||n<0||k<0||k>n||!(p>=0&&p<=1))return {error:'input'};
    if(p===0||p===1)return {value:(p===0?k===0:k===n)?1:0,underflow:false};
    var log=logChoose(n,k)+k*Math.log(p)+(n-k)*Math.log1p(-p);
    var value=Math.exp(Math.min(0,log));
    return {value:value,underflow:value===0};
  }
  return {describe:describe,fitLinear:fitLinear,normalProbabilities:normalProbabilities,binomial:binomial};
});
