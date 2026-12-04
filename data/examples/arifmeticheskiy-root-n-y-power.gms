[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float a = 4; float n = 2;
string info = "";
func f(x) = x >= 0 ? pow(x, 1 / n) : sqrt(x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (4, 2); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "показатель n"; variable = n; min = 2; max = 5; step = 1; default = 2 }
new UI { type = slider; label = "неотрицательное число a"; variable = a; min = 0; max = 8; step = 1; default = 4 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
float y = pow(a, 1/n);
P.pos.x = a; P.pos.y = y;
info = "При n = " + num(n, 0) + ", a = " + num(a, 0) + " единственный неотрицательный корень ⁿ√a ≈ " + num(y, 3) + ". При a = 0 он равен 0.";
}
]
