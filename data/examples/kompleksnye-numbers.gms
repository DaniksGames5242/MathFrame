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
string actionMode = "sum";
new UI { type = select; label = "действие"; variable = actionMode; options = ("sum", "product"); labels = ("Сложение", "Умножение"); default = "sum" }
Update {
 Z.pos.x = a; Z.pos.y = b; W.pos.x = c; W.pos.y = d;
 float re = a+c; float im = b+d; string caption = "Сумма";
 if(actionMode == "product") { re = a*c-b*d; im = a*d+b*c; caption = "Произведение"; }
 float drawingScale = max(1,max(abs(re),abs(im))/4.5);
 Z.pos.x = a/drawingScale; Z.pos.y = b/drawingScale; W.pos.x = c/drawingScale; W.pos.y = d/drawingScale;
 V.pos.x = re/drawingScale; V.pos.y = im/drawingScale;
 info = "z = "+complex(a,b,0)+", w = "+complex(c,d,0)+". "+caption+": "+complex(re,im,0)+".";
 if(drawingScale > 1) { info = info + " Масштаб для всех точек: 1 деление = "+ns(drawingScale,2)+" единиц; на чертеже результат ("+ns(re/drawingScale,2)+"; "+ns(im/drawingScale,2)+")."; }
}
]