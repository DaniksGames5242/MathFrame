[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float ss=1;float bb=2;float tt=0;
new UI { type = slider; label = "параметр σ в спектре"; variable = ss; min = 0.5; max = 2; step = 0.5; default = 1 }
new UI { type = slider; label = "нулевая частота B"; variable = bb; min = -2; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "момент времени t"; variable = tt; min = -3; max = 3; step = 0.5; default = 0 }
show axes=true; show grid=true;
Function invGauss(t){return bb*exp(-t*t/(2*ss*ss))/(ss*sqrt(2*pi));}
func itg(t)=invGauss(t);
draw Function { name="Time"; f="itg"; xmin=-6; xmax=6; segments=240; color=#3b82f6; thickness=3 }
new Point {name="Probe"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("P")}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float value=invGauss(tt);
Probe.pos.x=tt;Probe.pos.y=value;
row0="F(0) = "+ns(bb,3)+"; площадь сигнала = "+ns(bb,3)+".";
row1="Значение в нуле f(0) = "+ns(invGauss(0),3)+".";
row2="При t = "+ns(tt,3)+" восстановленное f(t) = "+ns(value,3)+".";

info=row0+" "+row1+" "+row2;
}
]