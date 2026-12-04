[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function complex(r,i,d) { if(i < -0.0000001) {return ns(r,d)+" − "+ns(-i,d)+"i";} return ns(r,d)+" + "+ns(i,d)+"i"; }
Function sq(x,y) { return x*x+y*y; }
float a = 2; float b = 1; float c = 1; float d = -1;
new UI { type = slider; label = "Re z"; variable = a; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "Im z"; variable = b; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "Re w"; variable = c; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "Im w"; variable = d; min = -3; max = 3; step = 1; default = -1 }
new Point { name = "Z"; pos = (2,1); color = #3b82f6; dynamic = false; collision = false; text = true("z") }
new Point { name = "W"; pos = (1,-1); color = #f97316; dynamic = false; collision = false; text = true("w") }
new Point { name = "V"; pos = (3,0); color = #22c55e; dynamic = false; collision = false; text = true("результат") }
Update {
 Z.pos.x = a; Z.pos.y = b; W.pos.x = c; W.pos.y = d; V.active = false;
 string classification = "Обе части ненулевые.";
 if(a == 0) { classification = "Точка на мнимой оси."; }
 if(b == 0) { classification = "Действительное число."; }
 if(a == 0 && b == 0) { classification = "Нуль лежит на обеих осях."; }
 string eq = "z ≠ w"; if(a == c && b == d) { eq="z = w"; }
 info = "z = "+complex(a,b,0)+": Re z = "+ns(a,0)+", Im z = "+ns(b,0)+". "+classification+" "+eq+".";
}
]