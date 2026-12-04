[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

float t=1; float sy=1; float sz=2;
new UI { type = slider; label = "коэффициент t"; variable = t; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "параметр y при t=0"; variable = sy; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "свободный параметр z"; variable = sz; min = -2; max = 2; step = 1; default = 2 }
string row1=""; string row2=""; string result=""; string tag="";
draw Text { name = "kernelHeading"; pos = (0,3); text = tag; size = 1.15; color = #f97316 }
draw Text { name = "basisA"; pos = (0,1.2); text = row1; size = 1.15; color = #3b82f6 }
draw Text { name = "basisB"; pos = (0,-0.6); text = row2; size = 1.15; color = #3b82f6 }
draw Text { name = "resultT"; pos = (0,-3); text = result; size = 1.15; color = #22c55e }
Function xyz(x,y,z){return "("+ns(x,0)+"; "+ns(y,0)+"; "+ns(z,0)+")";}
Update {
  float yy=-sz; float rk=2; row1="u = (1; −1; 1)"; row2="";
  if(t==0){yy=sy;rk=1;row1="u = (−2; 1; 0)";row2="v = (−1; 0; 1)";}
  float xx=-2*yy-sz;
  tag="Ранг "+ns(rk,0)+", размерность ядра "+ns(3-rk,0);
  result="Решение "+xyz(xx,yy,sz)+"; проверка: "+ns(xx+2*yy+sz,0)+" и "+ns(t*(yy+sz),0)+".";
  info=tag+". Базис: "+row1+"; "+row2+". "+result;
}
]