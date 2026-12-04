[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float aa=1;float bb=1;
new UI { type = slider; label = "коэффициент при u"; variable = aa; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "коэффициент при v"; variable = bb; min = -2; max = 2; step = 1; default = 1 }
show axes=true; show grid=true;
func poly(t)=(aa+bb)*t*t+aa*t+(aa-bb);
draw Function {name="Polynomial";f="poly";xmin=-1;xmax=1;segments=250;color=#a3e635;thickness=3}
string row0 = "";
draw Text { name = "Row0"; pos = (0,5); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,4.1); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,3.2); text = row2; size = 1.15; color = #22c55e }
Update {

float q=aa+bb;float b1=aa;float c=aa-bb;
row0="Коэффициенты при t², t, 1: "+ns(q,0)+"; "+ns(b1,0)+"; "+ns(c,0)+".";
row1="Значение комбинации при t=1: "+ns(q+b1+c,0)+".";
row2="Степень результата: 2.";
if(q==0){if(b1!=0){row2="Степень результата: 1.";}else{if(c!=0){row2="Степень результата: 0.";}else{row2="Нулевой многочлен тоже принадлежит P₂.";}}}

info=row0+" "+row1+" "+row2;
}
]