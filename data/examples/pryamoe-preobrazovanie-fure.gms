[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=2;float wid=1;float kk=0;
new UI { type = slider; label = "высота A"; variable = aa; min = 1; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "полуширина L"; variable = wid; min = 0.5; max = 2; step = 0.5; default = 1 }
new UI { type = slider; label = "пробная частота: кратность π/2"; variable = kk; min = -3; max = 3; step = 1; default = 0 }
show axes=true; show grid=true;
Function boxSpec(w){if(abs(w)<0.0000001){return 2*aa*wid;}return 2*aa*sin(w*wid)/w;}
func bw(w)=boxSpec(w);
draw Function { name="Spectrum"; f="bw"; xmin=-6; xmax=6; segments=240; color=#22c55e; thickness=3 }
new Point {name="Probe"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("P")}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float ww=kk*pi/2;float t=boxSpec(ww);
Probe.pos.x=ww;Probe.pos.y=t;
row0="Нулевая компонента = "+ns(2*aa*wid,3)+".";
row1="Первый положительный нуль: π/L = "+ns(pi/wid,3)+".";
row2="Проверка спектра: ω = "+ns(ww,3)+"; F(ω) = "+ns(t,3)+".";

info=row0+" "+row1+" "+row2;
}
]