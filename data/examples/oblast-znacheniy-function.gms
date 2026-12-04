[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed;
float c = -1;
string info = "";
func f(x) = x * x + c;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "V"; pos = (0, -1); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "вертикальный сдвиг c"; variable = c; min = -4; max = 4; step = 0.5; default = -1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
V.pos.y = c;
info = "y = x²" + term(c, 1) + ". Вершина (0; " + num(c, 1) + "). Область значений: [" + num(c, 1) + "; +∞), потому что x² ≥ 0.";
}
]
