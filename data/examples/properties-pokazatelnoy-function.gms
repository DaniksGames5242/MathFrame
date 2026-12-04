[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float a = 2; float x = 1;
string info = "";
func f(x) = pow(a,x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "V"; pos = (0, 1); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "основание a"; variable = a; min = 0.5; max = 3; step = 0.1; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
string trend = "возрастает"; if (a < 1) { trend = "убывает"; } if (a == 1) { trend = "постоянна: основание 1 — вырожденный случай"; }
info = "При a = " + num(a, 1) + " функция " + trend + ". a⁰ = 1; aˣ > 0 для любого x.";
if (a != 1) { info = info + " Область значений (0; +∞)."; }
else { info = info + " Множество значений {1}."; }
}
]
