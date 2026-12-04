[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

show axes = true; show grid = true;
float a=1; float c=-3; float d=0;
new UI { type = slider; label = "старший коэффициент a"; variable = a; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "линейный коэффициент c"; variable = c; min = -5; max = 5; step = 1; default = -3 }
new UI { type = slider; label = "свободный член d"; variable = d; min = -6; max = 6; step = 1; default = 0 }
func fn(x)=a*x*x*x+c*x+d;
draw Function { name = "F"; f = "fn"; xmin = -8; xmax = 8; segments = 800; color = #3b82f6; thickness = 3 }
draw Graph { name = "crossings"; graph = "zg"; nodeColor = #22c55e; nodeRadius = 7; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
string key="";
Function bis(l,h) {
 float ql=fn(l); float out=0;
 repeat(52){ out=(l+h)/2; float q=fn(out); if(q==0){l=out;h=out;} else {if(ql*q>0){l=out;ql=q;}else{h=out;}} }
 return out;
}
Function sg(x){if(x>0.00000001){return 1;}if(x < -0.00000001){return -1;}return 0;}
Update {
 string state=ns(a,0)+"/"+ns(c,0)+"/"+ns(d,0);
 if(state!=key){
  key=state; zg=newGraph(); string roots=""; float n=0; float unit=0;
  if(a==0){
   if(c==0&&d==0){info="a = 0, c = 0, d = 0. Тождество: любое действительное x.";}
   if(c==0&&d!=0){info="a = 0, c = 0. Постоянное противоречие: решений нет.";}
   if(c!=0){float u=-d/c;addNode(zg,"linear",[u,0]);info="a = 0: линейное уравнение, x = "+ns(u,3)+".";}
  }
  else {
   float B=2+max(abs(c/a),abs(d/a));float v=0;
   if(c/a<0){v=sqrt(-c/(3*a));}
   float count=1;if(v>0){count=3;}
   repeat(count){
    float l=-B;float h=B;
    if(v>0){if(i==0){h=-v;}if(i==1){l=-v;h=v;}if(i==2){l=v;}}
    if(sg(fn(l))==0){n=n+1; if(roots!=""){roots=roots+"; ";}roots=roots+ns(l,3)+" (двукратный)"; addNode(zg,"r"+ns(n,0),[l,0]);}
    if(sg(fn(l))*sg(fn(h))<0){float z=bis(l,h);n=n+1;if(roots!=""){roots=roots+"; ";}roots=roots+ns(z,3);addNode(zg,"r"+ns(n,0),[z,0]);}
   }
   if(c==0 && d==0){roots="0,000 (трёхкратный)";}
   info="Различных действительных корней: "+ns(n,0)+". x = "+roots+".";
  }
 }
}
]