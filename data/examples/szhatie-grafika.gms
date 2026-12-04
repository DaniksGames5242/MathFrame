[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed;
float k = 1;
string info = "";
func f(x) = x * x;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #f59e0b; thickness = 3 }
func g(x) = k * x * x;
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; grid = false; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (2, 4); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (2, 4); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "вертикальный масштаб k"; variable = k; min = 0.25; max = 1; step = 0.25; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
Q.pos.y = 4 * k;
info = "При k = " + num(k, 2) + " точка (2; 4) переходит в (2; " + num(4 * k, 1) + "). Абсцисса не меняется.";
}
]
