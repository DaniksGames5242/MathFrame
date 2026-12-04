[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=1;float bb=3;
new UI { type = slider; label = "второй корень"; variable = aa; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "третий корень"; variable = bb; min = -3; max = 3; step = 1; default = 3 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

float ab=aa-bb;float v=aa*aa*bb*bb*ab*ab;
row0="Корни: 0; "+ns(aa,0)+"; "+ns(bb,0)+".";
row1="Дискриминант = "+ns(v,0)+".";
row2="Три различных корня.";
if(v==0){row2="Есть двукратный корень.";}
if(aa==0 && bb==0){row2="Ноль — трёхкратный корень.";}

info=row0+" "+row1+" "+row2;
}
]