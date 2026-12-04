[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float xx=1;float yy=0;float h=1;
new UI { type = slider; label = "координата x"; variable = xx; min = -2; max = 2; step = 0.5; default = 1 }
new UI { type = slider; label = "координата y"; variable = yy; min = -2; max = 2; step = 0.5; default = 0 }
new UI { type = slider; label = "назначенное значение f(0,0)"; variable = h; min = -2; max = 2; step = 1; default = 1 }
func radial(t)=t;
draw Function { name = "Radial"; f = "radial"; xmin = 0.025; xmax = 4; segments = 250; color = #3b82f6; thickness = 3 }
new Point { name = "Center"; pos = (0,1); color = #22c55e; dynamic = false; collision = false; text = true("f(0,0)") }
new Point { name = "P"; pos = (1,1); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 float rad=sqrt(xx*xx+yy*yy);float val=rad;if(rad==0){val=h;}
 P.pos.x=rad;P.pos.y=val;Center.pos.y=h;
 info="Расстояние r = "+ns(rad,3)+". f"+xy(xx,yy)+" = "+ns(val,3)+". Предел в начале = 0.";
 if(h==0){info=info+" Функция непрерывна в начале.";}
 else{info=info+" Назначенное f(0,0) = "+ns(h,0)+" не равно пределу: устранимый разрыв.";}
}
]