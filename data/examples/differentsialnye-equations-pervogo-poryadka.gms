[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float k=1;float y0=3;float t=1;
new UI { type = slider; label = "коэффициент k"; variable = k; min = 0; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "начальное значение"; variable = y0; min = -2; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "время"; variable = t; min = 0; max = 4; step = 1; default = 1 }
func y(t)=1+(y0-1)*exp(-k*t);
func line(t)=1;
draw Function { name = "Sol"; f = "y"; xmin = 0; xmax = 5; segments = 250; color = #3b82f6; thickness = 3 }
draw Function { name = "Eq"; f = "line"; xmin = 0; xmax = 5; segments = 250; color = #94a3b8; thickness = 3 }
new Point { name = "P"; pos = (1,1.736); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 float z=y(t);P.pos.x=t;P.pos.y=z;
 string status="Скорость нулевая.";
 if(k*(1-z)>0.000001){status="Значение растёт.";}
 if(k*(1-z)<-0.000001){status="Значение убывает.";}
 info="k = "+ns(k,0)+", y(0) = "+ns(y0,0)+", t = "+ns(t,0)+": y = "+ns(z,3)+", y′ = "+ns(k*(1-z),3)+". "+status;
}
]