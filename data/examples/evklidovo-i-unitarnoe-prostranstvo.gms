[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=1;float bb=1;float dd=-1;
new UI { type = slider; label = "Re первой координаты v"; variable = aa; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "Im первой координаты v"; variable = bb; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "Im второй координаты v"; variable = dd; min = -2; max = 2; step = 1; default = -1 }

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,2.3); text = row3; size = 1.15; color = #22c55e }
Update {

float re=aa+dd;
row0="u = (1, i). Для u: сумма без сопряжения = 0, ⟨u,u⟩ = 2.";
row1="⟨u,v⟩ = "+"("+ns(re,0)+"; "+ns(bb,0)+")"+". ⟨v,u⟩ = "+"("+ns(re,0)+"; "+ns(-bb,0)+")"+".";
row2="Квадрат длины v: "+ns(aa*aa+bb*bb+dd*dd,0)+".";
row3="Не ортогональны.";
if(re==0 && bb==0){row3="Ортогональны: обе части равны нулю.";}

info=row0+" "+row1+" "+row2+" "+row3;
}
]