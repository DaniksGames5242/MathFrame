[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float t=1; float b=1;
new UI { type = slider; label = "коэффициент t в последнем уравнении"; variable = t; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "правая часть b после исключения"; variable = b; min = -2; max = 2; step = 1; default = 1 }
string row1=""; string row2=""; string row3=""; string conclusion="";

draw Text { name = "rowA"; pos = (0,3); text = row1; size = 1.15; color = #3b82f6 }
draw Text { name = "rowB"; pos = (0,1.3); text = row2; size = 1.15; color = #3b82f6 }
draw Text { name = "rowC"; pos = (0,-0.5); text = row3; size = 1.15; color = #f97316 }
draw Text { name = "conclusionT"; pos = (0,-3); text = conclusion; size = 1.15; color = #22c55e }

Update {
 row1="[1  1  1  |  3]"; row2="[0  1  1  |  1]"; row3="[0  0  "+ns(t,0)+"  |  "+ns(b,0)+"]";
 float rankA=3; float rankAug=3;
 if(t==0){rankA=2;if(b==0){rankAug=2;}}
 if(rankA<rankAug){conclusion="Ранги различны: решений нет.";}
 if(rankA==rankAug && rankA==2){conclusion="Ранги равны: один свободный параметр.";}
 if(rankA==rankAug && rankA==3){conclusion="Ранги равны: единственное решение.";}
 info=row3+". Ранг A = "+ns(rankA,0)+", ранг [A|b] = "+ns(rankAug,0)+". "+conclusion;
}
]