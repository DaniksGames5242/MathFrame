[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float kk=2;float hx=1;float hy=0;
new UI { type = slider; label = "множитель k в f(z)=1+kiz"; variable = kk; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "действительная часть шага"; variable = hx; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "мнимая часть шага"; variable = hy; min = -2; max = 2; step = 1; default = 0 }
show axes=true; show grid=true;
 new Point {name="InputDot"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("h")}
 new Point {name="OutputDot"; pos=(0,0); color=#22c55e; collision=false; dynamic=false; text=true("Δw")}

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float vx=-kk*hy;float vy=kk*hx;
InputDot.pos.x=hx;InputDot.pos.y=hy;OutputDot.pos.x=vx;OutputDot.pos.y=vy;
row0="Шаг (Re; Im) = ("+ns(hx,0)+"; "+ns(hy,0)+").";
row1="Приращение выхода = ("+ns(vx,0)+"; "+ns(vy,0)+").";
row2="Производная: ("+ns(0,0)+"; "+ns(kk,0)+").";
if(hx==0 && hy==0){row1=row1+" Нулевой шаг: отношение не определено.";}

info=row0+" "+row1+" "+row2;
}
]