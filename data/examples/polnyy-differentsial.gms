[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float hx=0.5;float hy=-0.5;
new UI { type = slider; label = "шаг dx"; variable = hx; min = -1; max = 1; step = 0.25; default = 0.5 }
new UI { type = slider; label = "шаг dy"; variable = hy; min = -1; max = 1; step = 0.25; default = -0.5 }
Function linear(t){return (3*hx+5*hy)*t;}
Function actual(t){return linear(t)+(hx*hx+hx*hy+2*hy*hy)*t*t;}
func tangent(t)=linear(t);
func realCurve(t)=actual(t);
draw Function { name = "Tangent"; f = "tangent"; xmin = 0; xmax = 1.3; segments = 250; color = #22c55e; thickness = 3 }
draw Function { name = "Actual"; f = "realCurve"; xmin = 0; xmax = 1.3; segments = 250; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1,-0.5); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 P.pos.x=1;P.pos.y=actual(1);
 info="Шаг "+xy(hx,hy)+". df = "+ns(linear(1),3)+", фактическое Δf = "+ns(actual(1),3)+". Остаток = "+ns(actual(1)-linear(1),3)+".";
}
]