[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}
show axes = true; show grid = true;
float y0=4;float r0=0;float t=1;
new UI { type = slider; label = "первое начальное значение"; variable = y0; min = 0; max = 5; step = 1; default = 4 }
new UI { type = slider; label = "второе начальное значение"; variable = r0; min = 0; max = 5; step = 1; default = 0 }
new UI { type = slider; label = "момент t"; variable = t; min = 0; max = 4; step = 1; default = 1 }
func y(t)=2+(y0-2)*exp(-t);
func z(t)=2+(r0-2)*exp(-t);
draw Function { name = "First"; f = "y"; xmin = 0; xmax = 5; segments = 250; color = #3b82f6; thickness = 3 }
draw Function { name = "Second"; f = "z"; xmin = 0; xmax = 5; segments = 250; color = #22c55e; thickness = 3 }
new Point { name = "P"; pos = (1,2.736); color = #f97316; dynamic = false; collision = false; text = true("P") }
Update {
 float u=y(t);float v=z(t);P.pos.x=t;P.pos.y=u;
 info="t = "+ns(t,0)+". Первое решение "+ns(u,3)+", второе "+ns(v,3)+". Разность z = "+ns(u-v,3)+", z′ = "+ns(v-u,3)+".";
 if(y0==r0){info=info+" Совпали начальные значения: совпали графики.";}
}
]