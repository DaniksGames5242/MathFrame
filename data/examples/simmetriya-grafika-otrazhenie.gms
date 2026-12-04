[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed;
float t = 0;
string info = "";
func f(x) = (x - 1) * (x - 1) + 1;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #f59e0b; thickness = 3 }
func g(x) = t == 0 ? f(x) : (t == 1 ? -f(x) : f(-x));
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; grid = false; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (2, 2); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (2, 2); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "0 — исходный; 1 — ось Ox; 2 — ось Oy"; variable = t; min = 0; max = 2; step = 1; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
Q.pos.x = 2; Q.pos.y = 2; string note = "исходный график";
if (t == 1) { Q.pos.y = -2; note = "отражение относительно Ox: y = −f(x)"; }
if (t == 2) { Q.pos.x = -2; note = "отражение относительно Oy: y = f(−x)"; }
info = "Синий: " + note + ". Точка (2; 2) переходит в (" + num(Q.pos.x, 0) + "; " + num(Q.pos.y, 0) + ").";
}
]
