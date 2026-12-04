[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float xx=2;float yy=3;
new UI { type = slider; label = "x"; variable = xx; min = -4; max = 4; step = 1; default = 2 }
new UI { type = slider; label = "y"; variable = yy; min = -4; max = 4; step = 1; default = 3 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

float u=xx+yy;float v=xx*yy;
row0="e₁ = x+y = "+ns(u,0)+". e₂ = xy = "+ns(v,0)+".";
row1="Прямой подсчёт x²+y² = "+ns(xx*xx+yy*yy,0)+".";
row2="Подстановка e₁²−2e₂ = "+ns(u*u-2*v,0)+".";

info=row0+" "+row1+" "+row2;
}
]