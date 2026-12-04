[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float kk=1;float aa=0;float bb=1;
new UI { type = slider; label = "сдвиг k в базисном векторе (k, 1)"; variable = kk; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "координата a в базисе B"; variable = aa; min = -1; max = 1; step = 1; default = 0 }
new UI { type = slider; label = "координата b в базисе B"; variable = bb; min = -1; max = 1; step = 1; default = 1 }
show axes=true; show grid=true;
new Point {name="Origin";pos=(0,0);color=#94a3b8;collision=false;dynamic=false;text=true("0")}
new Point {name="In";pos=(0,0);color=#f97316;collision=false;dynamic=false;text=true("v")}
new Point {name="Out";pos=(0,0);color=#a3e635;collision=false;dynamic=false;text=true("T(v)")}
new Line {name="InputVec";pos=(Origin,In);color=#f97316;thickness=3}
new Line {name="OutputVec";pos=(Origin,Out);color=#a3e635;thickness=3}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,2.3); text = row3; size = 1.15; color = #22c55e }
Update {

float x=aa+kk*bb;float y=bb;
In.pos.x=x;In.pos.y=y;
Out.pos.x=2*x;Out.pos.y=y;
row0="Базис B: (1; 0), "+"("+ns(kk,0)+"; "+ns(1,0)+")"+".";
row1="Столбцы матрицы: (2; 0), "+"("+ns(kk,0)+"; "+ns(1,0)+")"+".";
row2="Вход в обычных координатах: "+"("+ns(x,0)+"; "+ns(y,0)+")"+".";
row3="Образ: обычные "+"("+ns(2*x,0)+"; "+ns(y,0)+")"+"; в базисе B "+"("+ns(2*aa+kk*bb,0)+"; "+ns(bb,0)+")"+".";

info=row0+" "+row1+" "+row2+" "+row3;
}
]