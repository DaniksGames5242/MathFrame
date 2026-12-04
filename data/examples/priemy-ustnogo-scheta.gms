[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=38;float bb=7;string mode="plus";
new UI {type=select; label="устное действие"; variable=mode; options=("plus","minus"); labels=("Сложение","Вычитание"); default="plus"}
new UI { type = slider; label = "первое число"; variable = aa; min = 20; max = 90; step = 1; default = 38 }
new UI { type = slider; label = "второе число"; variable = bb; min = 0; max = 10; step = 1; default = 7 }

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,3.8899999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,2.78); text = row2; size = 1.15; color = #22c55e }
Update {

float dec=aa-10*floor(aa/10);float gap=10-dec;float dir=1;string sign="+";
if(mode=="minus"){gap=dec;dir=-1;sign="−";}
float mid=aa+dir*gap;float end=aa+dir*bb;
row0="Пример: "+ns(aa,0)+" "+sign+" "+ns(bb,0)+" = "+ns(end,0)+".";
row1="До круглого десятка не доходим.";
row2="Считаем сразу.";
if(bb==0){row1="Ничего не меняется.";row2="Второе число — 0.";}
else{if(bb>=gap){
 row1="Первый шаг: "+ns(aa,0)+" "+sign+" "+ns(gap,0)+" = "+ns(mid,0)+".";
 row2="Второй шаг: "+ns(mid,0)+" "+sign+" "+ns(bb-gap,0)+" = "+ns(end,0)+".";
 if(bb==gap){row2="Остановились ровно на десятке. Дальше считать не надо.";}
 if(gap==0){row1="Начали с круглого десятка: первый шаг не нужен.";}
}}

info=row0+" "+row1+" "+row2;
}
]