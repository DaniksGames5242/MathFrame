[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float a = 3; float b = 2;
string info = "";
func f(x) = 1;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #f59e0b; thickness = 3 }
func g(x) = -1;
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; grid = false; color = #22c55e; thickness = 3 }
new Point { name = "P"; pos = (4.24, 1); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (4.24, -1); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "множитель a"; variable = a; min = -3; max = 3; step = 0.5; default = 3 }
new UI { type = slider; label = "подкоренное число b"; variable = b; min = 0; max = 6; step = 0.5; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
float out = a * sqrt(b); float inside = a * a * b;
float back = sqrt(inside); if (a < 0) { back = -back; }
P.pos.x = out; Q.pos.x = back;
string minus = ""; if (a < 0) { minus = "−"; }
info = "a²b = " + format(inside, 2) + ". После внесения: a√b = " + minus + "√(" + format(inside, 2) + ") ≈ " + num(out, 2) + ". Оранжевая метка — исходное выражение, зелёная — преобразованное. Их абсциссы совпадают.";
if (a < 0) { info = info + " При a < 0 знак минус остаётся снаружи."; }
}
]
