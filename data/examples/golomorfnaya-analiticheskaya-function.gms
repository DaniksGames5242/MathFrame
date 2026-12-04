[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

string mode="modulus";float xx=0;float yy=0;
new UI {type=select; label="формула"; variable=mode; options=("modulus","reciprocal"); labels=("Модуль в квадрате |z|²","Обратное 1/z"); default="modulus"}
new UI { type = slider; label = "действительная часть точки"; variable = xx; min = -2; max = 2; step = 1; default = 0 }
new UI { type = slider; label = "мнимая часть точки"; variable = yy; min = -2; max = 2; step = 1; default = 0 }

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float s2=xx*xx+yy*yy;
row0="Точка ("+ns(xx,0)+"; "+ns(yy,0)+").";
row1="Комплексной производной в точке нет.";
row2="Голоморфной окрестности нет.";
if(mode=="modulus" && s2==0){row1="Производная в точке есть: (0; 0).";}
if(mode=="reciprocal"){
 if(s2>0){
 float re=(yy*yy-xx*xx)/(s2*s2);float im=2*xx*yy/(s2*s2);
 row1="Производная в точке: ("+ns(re,2)+"; "+ns(im,2)+").";
 row2="Голоморфна в окрестности точки.";
 }else{row1="Функция в точке не определена.";}
}

info=row0+" "+row1+" "+row2;
}
]