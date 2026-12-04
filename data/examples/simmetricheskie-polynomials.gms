[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=1;float bb=2;float xx=1;float yy=2;
new UI { type = slider; label = "коэффициент a"; variable = aa; min = -2; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "коэффициент b"; variable = bb; min = -2; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "x"; variable = xx; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "y"; variable = yy; min = -3; max = 3; step = 1; default = 2 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

float p=aa*xx*xx+bb*yy*yy+xx*yy;float q=aa*yy*yy+bb*xx*xx+xx*yy;
row0="P(x,y) = "+ns(p,0)+". P(y,x) = "+ns(q,0)+".";
row1="Разность = "+ns(p-q,0)+".";
row2="Несимметрический многочлен: a ≠ b.";
if(aa==bb){row2="Симметрический многочлен: a = b.";}

info=row0+" "+row1+" "+row2;
}
]