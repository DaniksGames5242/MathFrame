[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float b = 1;
string info = "";
func f(x) = sin(b*x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 220; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0.4, 0.39); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (6.68, 0.39); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "коэффициент b"; variable = b; min = -3; max = 3; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.active = b != 0; Q.active = P.active; P.pos.y = sin(b * 0.4);
if (b == 0) { info = "y = 0: любое положительное T является периодом, наименьшего положительного нет."; }
else {
  float T = 2 * 3.141592653589793 / abs(b); Q.pos.x = 0.4 + T; Q.pos.y = sin(b * Q.pos.x);
  info = "Основной период T = 2π/|b| ≈ " + num(T,3) + ". f(0,4) ≈ " + num(P.pos.y,3) + ", f(0,4 + T) ≈ " + num(Q.pos.y,3) + ".";
}
}
]
