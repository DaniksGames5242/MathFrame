[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float rr=1;float ss=2;float tt=-1;float kk=1;
new UI { type = slider; label = "первый корень"; variable = rr; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "второй корень"; variable = ss; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "третий корень"; variable = tt; min = -3; max = 3; step = 1; default = -1 }
new UI { type = slider; label = "старший коэффициент"; variable = kk; min = 1; max = 3; step = 1; default = 1 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

float eOne=rr+ss+tt;float eTwo=rr*ss+rr*tt+ss*tt;float eThree=rr*ss*tt;
row0="Корни: "+ns(rr,0)+"; "+ns(ss,0)+"; "+ns(tt,0)+".";
row1="Симметрические суммы: "+ns(eOne,0)+"; "+ns(eTwo,0)+"; "+ns(eThree,0)+".";
row2="Коэффициенты x³, x², x, 1: "+ns(kk,0)+"; "+ns(-kk*eOne,0)+"; "+ns(kk*eTwo,0)+"; "+ns(-kk*eThree,0)+".";

info=row0+" "+row1+" "+row2;
}
]