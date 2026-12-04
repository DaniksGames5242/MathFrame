[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float rr=1;
new UI { type = slider; label = "корень r линейного многочлена"; variable = rr; min = -2; max = 5; step = 1; default = 1 }
string row0 = "";
draw Text { name = "Row0"; pos = (0,3.8); text = row0; size = 1.15; color = #cbd5e1 }
string row1 = "";
draw Text { name = "Row1"; pos = (0,2.4499999999999997); text = row1; size = 1.15; color = #cbd5e1 }
string row2 = "";
draw Text { name = "Row2"; pos = (0,1.0999999999999996); text = row2; size = 1.15; color = #22c55e }
Update {

float v=rr*rr-5*rr+6;
row0="g(x)=x−r; r = "+ns(rr,0)+".";
row1="Результант = f(r) = "+ns(v,0)+".";
row2="Общего корня нет.";
if(v==0){row2="Общий корень x = "+ns(rr,0)+".";}

info=row0+" "+row1+" "+row2;
}
]