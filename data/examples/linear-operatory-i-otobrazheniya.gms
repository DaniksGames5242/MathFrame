[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float hh=1;
new UI { type = slider; label = "вертикальный сдвиг h"; variable = hh; min = -2; max = 2; step = 1; default = 1 }
show axes=true; show grid=true;
new Point {name="Once";pos=(0,0);color=#f97316;collision=false;dynamic=false;text=true("T(u+v)")}
new Point {name="Twice";pos=(0,0);color=#a3e635;collision=false;dynamic=false;text=true("Tu+Tv")}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,2.3); text = row3; size = 1.15; color = #22c55e }
Update {

float ay=3+hh;float by=3+2*hh;
Once.pos.x=3;Once.pos.y=ay;
Twice.pos.x=3;Twice.pos.y=by;
row0="Образ нуля: "+"("+ns(0,0)+"; "+ns(hh,0)+")"+".";
row1="T(u+v) = "+"("+ns(3,0)+"; "+ns(ay,0)+")"+".";
row2="T(u)+T(v) = "+"("+ns(3,0)+"; "+ns(by,0)+")"+".";
row3="Не совпадают: сдвиг нарушает линейность.";
if(hh==0){row3="Совпадают: при h=0 оператор линейный.";}

info=row0+" "+row1+" "+row2+" "+row3;
}
]