[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float ss=1;
new UI { type = slider; label = "ширина импульса σ"; variable = ss; min = 0.5; max = 2; step = 0.5; default = 1 }
show axes=true; show grid=true;
Function gauss(t) { return exp(-t*t/(2*ss*ss))/(ss*sqrt(2*pi)); }
Function spec(w) { return exp(-ss*ss*w*w/2); }
func tg(t)=gauss(t);
func wg(w)=spec(w);
draw Function { name="Time"; f="tg"; xmin=-6; xmax=6; segments=240; color=#3b82f6; thickness=3 }
draw Function { name="Freq"; f="wg"; xmin=-6; xmax=6; segments=240; color=#22c55e; thickness=3 }
new Point {name="Probe"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("P")}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float probe=1/ss;
Probe.pos.x=probe;Probe.pos.y=spec(probe);
row0="Ширина сигнала σ = "+ns(ss,3)+".";
row1="Нулевая компонента = 1. Частота уровня e^(−1/2) = "+ns(probe,3)+".";
row2="Зелёный график: P "+"("+ns(probe,3)+"; "+ns(spec(probe),3)+")"+".";

info=row0+" "+row1+" "+row2;
}
]