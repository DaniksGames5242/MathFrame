[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float kk=2;float bb=1;
new UI { type = slider; label = "наклон k"; variable = kk; min = -2; max = 2; step = 1; default = 2 }
new UI { type = slider; label = "сдвиг b"; variable = bb; min = -2; max = 2; step = 1; default = 1 }
show axes=true; show grid=true;
func aff(t)=kk*t+bb;
draw Function {name="Affine";f="aff";xmin=-4;xmax=4;segments=250;color=#a3e635;thickness=3}
new Point {name="Probe";pos=(0,0);color=#f97316;collision=false;dynamic=false;text=true("u+v")}
new Point {name="U";pos=(0,0);color=#3b82f6;collision=false;dynamic=false;text=true("u")}
new Point {name="V";pos=(0,0);color=#c084fc;collision=false;dynamic=false;text=true("v")}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,2.3); text = row3; size = 1.15; color = #22c55e }
Update {

Probe.pos.x=0;Probe.pos.y=2*bb;
U.pos.x=1;U.pos.y=kk+bb;
V.pos.x=-1;V.pos.y=-kk+bb;
row0="Прямая: y = kx+b; k = "+ns(kk,0)+", b = "+ns(bb,0)+".";
row1="u = "+"("+ns(1,0)+"; "+ns(kk+bb,0)+")"+"; v = "+"("+ns(-1,0)+"; "+ns(-kk+bb,0)+")"+".";
row2="Сумма u+v = "+"("+ns(0,0)+"; "+ns(2*bb,0)+")"+".";
row3="Нуля нет, и сумма вне прямой: не подпространство.";
if(bb==0){row3="Ноль и все линейные комбинации на прямой: подпространство.";}

info=row0+" "+row1+" "+row2+" "+row3;
}
]