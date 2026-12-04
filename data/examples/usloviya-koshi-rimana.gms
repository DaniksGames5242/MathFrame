[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

string mode="square";float xx=1;float yy=1;
new UI {type=select; label="формула"; variable=mode; options=("square","modulus"); labels=("Квадрат z²","Модуль в квадрате |z|²"); default="square"}
new UI { type = slider; label = "координата x"; variable = xx; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "координата y"; variable = yy; min = -2; max = 2; step = 1; default = 1 }

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float ux=2*xx;float uy=-2*yy;float vx=2*yy;float vy=2*xx;
if(mode=="modulus"){uy=2*yy;vx=0;vy=0;}
row0="Первое условие: uₓ = "+ns(ux,0)+"; vᵧ = "+ns(vy,0)+".";
row1="Второе условие: uᵧ = "+ns(uy,0)+"; −vₓ = "+ns(-vx,0)+".";
row2="В этой точке нет комплексной производной.";
if(ux==vy && uy==-vx){row2="Комплексная производная: ("+ns(ux,0)+"; "+ns(vx,0)+").";}

info=row0+" "+row1+" "+row2;
}
]