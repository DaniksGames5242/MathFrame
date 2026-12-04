[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float xx=2;float yy=1;float stepH=1;string axis="x";float baseline=0;
new UI { type = slider; label = "координата x точки"; variable = xx; min = -2; max = 2; step = 1; default = 2 }
new UI { type = slider; label = "координата y точки"; variable = yy; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "шаг вдоль выбранной оси"; variable = stepH; min = 0; max = 1; step = 0.25; default = 1 }
new UI { type = select; label = "какую координату меняем"; variable = axis; options = ("x","y"); labels = ("По x","По y"); default = "x" }
Function surface(x,y){return x*x+x*y+2*y*y;}
Function slice(h){if(axis=="x"){return surface(xx+h,yy)-surface(xx,yy);}return surface(xx,yy+h)-surface(xx,yy);}
func grap(h)=slice(h);
draw Function { name = "Slice"; f = "grap"; xmin = -1.5; xmax = 1.5; segments = 250; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1,6); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 float d=2*xx+yy;if(axis=="y"){d=xx+4*yy;}
 P.pos.x=stepH;P.pos.y=slice(stepH);
 info="Сечение по "+axis+". Частная производная = "+ns(d,3)+".";
 if(stepH>0){info=info+" При h = "+ns(stepH,2)+" наклон секущей = "+ns(slice(stepH)/stepH,3)+".";}
 else{info=info+" h = 0: секущая не определена; производная — предел её наклонов.";}
}
]