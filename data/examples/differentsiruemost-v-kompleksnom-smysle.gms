[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

string mode="square";string axis="real";float tt=1;
new UI {type=select; label="функция"; variable=mode; options=("square","conj"); labels=("Квадрат z²","Сопряжение z̄"); default="square"}
new UI {type=select; label="направление шага"; variable=axis; options=("real","imag"); labels=("Вещественное h=t","Мнимое h=it"); default="real"}
new UI { type = slider; label = "величина шага t"; variable = tt; min = 0.1; max = 1; step = 0.1; default = 1 }
show axes=true; show grid=true;
 new Point {name="InputDot"; pos=(0,0); color=#f97316; collision=false; dynamic=false; text=true("h")}
 new Point {name="OutputDot"; pos=(0,0); color=#22c55e; collision=false; dynamic=false; text=true("Δf/h")}

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float hx=tt;float hy=0;
if(axis=="imag"){hx=0;hy=tt;}
float re=2+hx;float im=hy;
row2="Общий предел для квадрата: (2; 0).";
if(mode=="conj"){
 re=1;im=0;
 if(axis=="imag"){re=-1;}
 row2="Общего предела для сопряжения нет.";
}
InputDot.pos.x=hx;InputDot.pos.y=hy;OutputDot.pos.x=re;OutputDot.pos.y=im;
row0="Шаг ("+ns(hx,2)+"; "+ns(hy,2)+").";
row1="Разностное отношение = ("+ns(re,2)+"; "+ns(im,2)+").";

info=row0+" "+row1+" "+row2;
}
]