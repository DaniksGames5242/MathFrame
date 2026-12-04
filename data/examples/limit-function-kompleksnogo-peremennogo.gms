[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float tt=1;string way="horizontal";
new UI {type=select; label="прямой путь"; variable=way; options=("horizontal","vertical","diagonal"); labels=("Действительная ось","Мнимая ось","Диагональ y = x"); default="horizontal"}
new UI { type = slider; label = "шаг t"; variable = tt; min = 0.1; max = 1; step = 0.1; default = 1 }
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

float xx=tt;float yy=0;string tag="Действительная ось";
if(way=="vertical"){xx=0;yy=tt;tag="Мнимая ось";}
if(way=="diagonal"){yy=tt;tag="Диагональ";}
float re=(xx*xx-yy*yy)/(xx*xx+yy*yy);float im=-2*xx*yy/(xx*xx+yy*yy);
InputDot.pos.x=xx;InputDot.pos.y=yy;OutputDot.pos.x=re;OutputDot.pos.y=im;
row0=tag+": вход ("+ns(xx,2)+"; "+ns(yy,2)+").";
row1="Значение z̄/z = ("+ns(re,0)+"; "+ns(im,0)+").";
row2="По этому пути предел совпадает со значением.";

info=row0+" "+row1+" "+row2;
}
]