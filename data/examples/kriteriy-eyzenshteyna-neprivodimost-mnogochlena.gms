[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=2;float bb=4;float cc=2;
new UI { type = slider; label = "коэффициент при x²"; variable = aa; min = -6; max = 6; step = 1; default = 2 }
new UI { type = slider; label = "коэффициент при x"; variable = bb; min = -6; max = 6; step = 1; default = 4 }
new UI { type = slider; label = "свободный член"; variable = cc; min = -6; max = 6; step = 1; default = 2 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

row0="Коэффициенты после старшего: "+ns(aa,0)+"; "+ns(bb,0)+"; "+ns(cc,0)+".";
row1="Все три делятся на 2, свободный член не делится на 4.";
row2="Критерий доказывает неприводимость над ℚ.";
if(aa-2*floor(aa/2)!=0 || bb-2*floor(bb/2)!=0 || cc-2*floor(cc/2)!=0){row1="Не все младшие коэффициенты делятся на 2.";row2="Проверка с p = 2 не даёт вывода.";}
else{if(cc-4*floor(cc/4)==0){row1="Свободный член делится на 4.";row2="Проверка с p = 2 не даёт вывода.";}}

info=row0+" "+row1+" "+row2;
}
]