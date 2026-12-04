[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float d = 1;
string info = "";
func f(x) = x*x*x - 2*x + 1;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "делитель x − d, число d"; variable = d; min = -2; max = 2; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float q0 = d*d - 2; float r = d*q0 + 1;
P.pos.x = d; P.pos.y = r;
info = "Делим x³ − 2x + 1 на (x" + term(-d,0) + "). 1. Первый член x²: после вычитания остаётся " + num(d,0) + "x² − 2x + 1. 2. Член при x: " + num(d,0) + "x, остаток этого шага " + num(q0,0) + "x + 1. 3. Последний член " + num(q0,0) + ". Частное x²" + term(d,0) + "x" + term(q0,0) + "; остаток " + num(r,0) + ".";

}
]
