[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float lag=1;float t=2;
new UI { type = slider; label = "момент окончания ожидания a"; variable = lag; min = 0; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "момент наблюдения t"; variable = t; min = 0; max = 4; step = 1; default = 2 }
Function delay(t){float v=max(0,t-lag);return v*v/4;}
func branch(t)=delay(t);
func zero(t)=0;
draw Function { name = "Zero"; f = "zero"; xmin = 0; xmax = 5; segments = 250; color = #22c55e; thickness = 3 }
draw Function { name = "Delay"; f = "branch"; xmin = 0; xmax = 5; segments = 250; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (2,0.25); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 float val=delay(t);float deriv=max(0,t-lag)/2;
 P.pos.x=t;P.pos.y=val;
 info="Обе кривые имеют y(0) = 0. Ожидание до "+ns(lag,0)+", t = "+ns(t,0)+". Постоянное решение 0; второе y = "+ns(val,3)+", y′ = "+ns(deriv,3)+", √|y| = "+ns(sqrt(abs(val)),3)+".";
 if(t==lag){info=info+" В точке соединения производная равна 0.";}
}
]