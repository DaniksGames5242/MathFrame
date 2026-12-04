[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed;
float h = 0; float v = 0;
string info = "";
func f(x) = x * x - 2;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #f59e0b; thickness = 3 }
func g(x) = (x - h) * (x - h) - 2 + v;
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; grid = false; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, -2); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (0, -2); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "горизонтальный сдвиг h"; variable = h; min = -4; max = 4; step = 0.5; default = 0 }
new UI { type = slider; label = "вертикальный сдвиг v"; variable = v; min = -3; max = 3; step = 0.5; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
Q.pos.x = h; Q.pos.y = -2 + v;
info = "Исходная вершина (0; −2) переходит в (" + num(h, 1) + "; " + num(-2 + v, 1) + "). Сдвиг на вектор (" + num(h, 1) + "; " + num(v, 1) + ").";
}
]
