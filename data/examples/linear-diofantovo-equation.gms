[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=6;float bb=9;float cc=12;float tt=0;
new UI { type = slider; label = "коэффициент a"; variable = aa; min = 0; max = 12; step = 1; default = 6 }
new UI { type = slider; label = "коэффициент b"; variable = bb; min = 0; max = 12; step = 1; default = 9 }
new UI { type = slider; label = "правая часть c"; variable = cc; min = -15; max = 15; step = 1; default = 12 }
new UI { type = slider; label = "целый параметр t"; variable = tt; min = -3; max = 3; step = 1; default = 0 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

float dd=aa;float dv=bb;
float pp=1;float pv=0;float qq=0;float qv=1;
repeat(12){
 if(dv>0){float k=floor(dd/dv);float tmp=dd-k*dv;dd=dv;dv=tmp;
 tmp=pp-k*pv;pp=pv;pv=tmp;tmp=qq-k*qv;qq=qv;qv=tmp;}
}
row0="a = "+ns(aa,0)+", b = "+ns(bb,0)+", c = "+ns(cc,0)+". НОД = "+ns(dd,0)+".";
row1="";row2="";
if(dd==0){
 if(cc==0){row2="Все целочисленные пары подходят.";}
 else{row2="Ни одна целочисленная пара не подходит.";}
} else {
 float q=floor(cc/dd);
 if(cc!=dd*q){row2="НОД не делит c: целых решений нет.";}
 else {
  float xx0=pp*q;float yy0=qq*q;
  float sx=bb/dd;float sy=-aa/dd;
  float xx=xx0+sx*tt;float yy=yy0+sy*tt;
  row1="Начальная пара ("+ns(xx0,0)+"; "+ns(yy0,0)+"). Шаг ("+ns(sx,0)+"; "+ns(sy,0)+").";
  row2="Выбранная пара ("+ns(xx,0)+"; "+ns(yy,0)+"). Проверка a·x+b·y = "+ns(aa*xx+bb*yy,0)+".";
 }
}

info=row0+" "+row1+" "+row2;
}
]