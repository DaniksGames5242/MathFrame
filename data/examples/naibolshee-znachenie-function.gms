[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed;
float h = 0; float c = 1;
string info = "";
func f(x) = -(x - h) * (x - h) + c;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "V"; pos = (0, 1); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "координата вершины h"; variable = h; min = -4; max = 4; step = 0.5; default = 0 }
new UI { type = slider; label = "высота вершины c"; variable = c; min = -4; max = 4; step = 0.5; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
V.pos.x = h; V.pos.y = c;
info = "Наибольшее значение " + num(c, 1) + " достигается при x = " + num(h, 1) + ". Вершина (" + num(h, 1) + "; " + num(c, 1) + ").";
}
]
