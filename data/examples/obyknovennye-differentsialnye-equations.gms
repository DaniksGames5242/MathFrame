[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float init=3; float t=1;
new UI { type = slider; label = "начальное значение y(0)"; variable = init; min = -3; max = 3; step = 1; default = 3 }
new UI { type = slider; label = "точка наблюдения t"; variable = t; min = -2; max = 2; step = 1; default = 1 }
func sol(t)=t*t+init;
draw Function { name = "Sol"; f = "sol"; xmin = -2.4; xmax = 2.4; segments = 250; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1,4); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 P.pos.x=t;P.pos.y=sol(t);
 info="y′ = 2t, y(0) = "+ns(init,0)+". При t = "+ns(t,0)+": y = "+ns(sol(t),0)+", производная y′ = "+ns(2*t,0)+".";
}
]