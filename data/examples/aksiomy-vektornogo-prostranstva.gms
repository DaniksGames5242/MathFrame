[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=1;float bb=2;string mode="ordinary";
new UI {type=select; label="сложение векторов"; variable=mode; options=("ordinary","shifted"); labels=("Обычное","Сдвинутое на единицу"); default="ordinary"}
new UI { type = slider; label = "скаляр a"; variable = aa; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "скаляр b"; variable = bb; min = -2; max = 2; step = 1; default = 2 }

string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #cbd5e1 }
string row3 = "";
draw Text { name = "Row3"; pos = (0,2.3); text = row3; size = 1.15; color = #22c55e }
Update {

float shift=0;if(mode=="shifted"){shift=1;}
float t=aa+bb;
row0="a = "+ns(aa,0)+"; b = "+ns(bb,0)+". Нейтральный элемент: "+"("+ns(-shift,0)+"; "+ns(0,0)+")"+".";
row1="(a+b)v = "+"("+ns(2*t,0)+"; "+ns(t,0)+")"+".";
row2="Сумма av и bv = "+"("+ns(2*t+shift,0)+"; "+ns(t,0)+")"+".";
row3="Распределительный закон выполняется.";
if(shift==1){row3="Распределительный закон нарушен.";}

info=row0+" "+row1+" "+row2+" "+row3;
}
]