[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed;
float u = 1;
string info = "";
func f(x) = x * x * x;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1, 1); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (-1, -1); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "расстояние u до нуля"; variable = u; min = 0; max = 2; step = 0.5; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
P.pos.x = u; P.pos.y = f(u); Q.pos.x = -u; Q.pos.y = f(-u);
info = "y = x³. f(" + num(u, 1) + ") = " + num(f(u), 3) + ", f(" + num(-u, 1) + ") = " + num(f(-u), 3) + ". Значения противоположны; симметрия относительно начала координат.";
}
]
