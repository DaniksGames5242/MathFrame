[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float mm=3;float nn=2;
new UI { type = slider; label = "параметр m"; variable = mm; min = 1; max = 7; step = 1; default = 3 }
new UI { type = slider; label = "параметр n"; variable = nn; min = 1; max = 7; step = 1; default = 2 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

row0="m = "+ns(mm,0)+"; n = "+ns(nn,0)+".";
row1="Параметры должны удовлетворять m > n > 0.";row2="";
if(mm>nn){
 float aa=mm*mm-nn*nn;float bb=2*mm*nn;float cc=mm*mm+nn*nn;
 float dd=1;
 repeat(100){ float ii=i+1;
  if(aa==ii*floor(aa/ii) && bb==ii*floor(bb/ii) && cc==ii*floor(cc/ii)){dd=ii;}
 }
 row1="Тройка ("+ns(aa,0)+"; "+ns(bb,0)+"; "+ns(cc,0)+"). "+ns(aa*aa+bb*bb,0)+" = "+ns(cc*cc,0)+".";
 row2="НОД тройки = "+ns(dd,0)+".";
 if(dd==1){row2=row2+" Примитивная.";}else{row2=row2+" Непримитивная.";}
}

info=row0+" "+row1+" "+row2;
}
]