[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=2;float bb=3;float cc=1;
new UI { type = slider; label = "коэффициент при x²y"; variable = aa; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "коэффициент при xy²"; variable = bb; min = -3; max = 3; step = 1; default = 3 }
new UI { type = slider; label = "свободный член"; variable = cc; min = -3; max = 3; step = 1; default = 1 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

row0="При x²y: "+ns(aa,0)+". При xy²: "+ns(bb,0)+". Константа: "+ns(cc,0)+".";
row1="Пары показателей (2,1) и (1,2) различны.";
row2="Полная степень 3.";
if(aa==0 && bb==0){if(cc==0){row2="Нулевой многочлен: степень не назначена.";}else{row2="Ненулевая константа: степень 0.";}}

info=row0+" "+row1+" "+row2;
}
]