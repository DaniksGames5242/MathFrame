[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

string mode="integers";float aa=2;float bb=2;float cc=1;
new UI {type = select; label="кольцо коэффициентов"; variable=mode; options=("integers","mod4"); labels=("Целые числа","Остатки по модулю 4"); default="integers"}
new UI { type = slider; label = "a: коэффициент первого множителя ax"; variable = aa; min = 1; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "b: коэффициент второго множителя bx+c"; variable = bb; min = 1; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "c: константа второго множителя"; variable = cc; min = 0; max = 3; step = 1; default = 1 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

float v=aa*bb;float u=aa*cc;
if(mode=="mod4"){v=v-4*floor(v/4);u=u-4*floor(u/4);}
row0="Степени множителей: 1 и 1.";
row1="Коэффициенты произведения при x² и x: "+ns(v,0)+"; "+ns(u,0)+".";
row2="Степень произведения 2.";
if(v==0){if(u==0){row2="Произведение равно нулевому многочлену.";}else{row2="Степень произведения 1.";} }

info=row0+" "+row1+" "+row2;
}
]