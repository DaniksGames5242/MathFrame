[
description = "{info}"
field width = 16; field height = 14; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
float initial = 2; float rate = 1; float t = 2; string info = "";
func y(x) = initial+rate*x;
draw Function { name = "solution"; f = "y"; xmin = 0; xmax = 4; color = #3b82f6; thickness = 3 }
new Point { name = "Now"; pos = (2,4); color = #f97316; dynamic = false; collision = false }
new UI { type = slider; label = "начальное значение y(0)"; variable = initial; min = 0; max = 4; step = 1; default = 2 }
new UI { type = slider; label = "постоянная скорость y′"; variable = rate; min = -1; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "время t"; variable = t; min = 0; max = 4; step = 1; default = 2 }
Function n(v) { if(v < 0) { return "−" + format(-v,0); } return format(v,0); }
Update {
 Now.pos.x = t; Now.pos.y = y(t);
 info = "Скорость y′ = "+n(rate)+"; начальное значение y(0) = "+n(initial)+". При t = "+n(t)+" получаем y = "+n(y(t))+". Изменение от начала: "+n(rate*t)+".";
}
]
