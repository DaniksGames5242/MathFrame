[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float xx=1;float yy=2;
new UI { type = slider; label = "действительная часть x"; variable = xx; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "мнимая часть y"; variable = yy; min = -2; max = 2; step = 1; default = 2 }
show axes=true; show grid=true;
 new Point {name="InputDot"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("z")}
 new Point {name="OutputDot"; pos=(0,0); color=#22c55e; collision=false; dynamic=false; text=true("w")}

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float u=xx*xx-yy*yy;float v=2*xx*yy;
InputDot.pos.x=xx;InputDot.pos.y=yy;OutputDot.pos.x=u;OutputDot.pos.y=v;
row0="Вход z = ("+ns(xx,0)+"; "+ns(yy,0)+").";
row1="Re(z²) = "+ns(u,0)+". Im(z²) = "+ns(v,0)+".";
row2="Выход w = ("+ns(u,0)+"; "+ns(v,0)+").";

info=row0+" "+row1+" "+row2;
}
]