[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float order=1; float shift=1; float slope=1; float t=1;
new UI { type = slider; label = "порядок в примере y⁽ⁿ⁾ = 2"; variable = order; min = 1; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "начальное значение C₀"; variable = shift; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "C₁ для второго порядка"; variable = slope; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "момент t"; variable = t; min = -2; max = 2; step = 1; default = 1 }
Function y(t){if(order==1){return 2*t+shift;}return t*t+slope*t+shift;}
func graph(t)=y(t);
draw Function { name = "Sol"; f = "graph"; xmin = -2.5; xmax = 2.5; segments = 250; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1,3); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 P.pos.x=t;P.pos.y=y(t);
 float dydt=2;float dd=0;
 if(order==2){dydt=2*t+slope;dd=2;}
 info="Порядок "+ns(order,0)+". t = "+ns(t,0)+": y = "+ns(y(t),0)+", y′ = "+ns(dydt,0)+", y″ = "+ns(dd,0)+".";
}
]