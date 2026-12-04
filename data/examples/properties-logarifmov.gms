[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float u = 2; float v = 4; float ok = 0;
string info = "";
func f(x) = 0;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new Point { name = "Q"; pos = (0, 1); dynamic = false; collision = false; color = #22c55e; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "первый аргумент u"; variable = u; min = -4; max = 5; step = 1; default = 2 }
new UI { type = slider; label = "второй аргумент v"; variable = v; min = -4; max = 5; step = 1; default = 4 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0 || a == 1) { info = "Основание недопустимо."; }
else {
  if (u <= 0 || v <= 0) { info = "Для суммы отдельных логарифмов нужны u > 0 и v > 0. Даже если uv положительно, равенство на таких аргументах неприменимо."; }
  else {
    float l = log(u)/log(a) + log(v)/log(a); float r = log(u*v)/log(a);
    ok = 1; P.pos.x = l; Q.pos.x = r;
    info = "logₐ u + logₐ v ≈ " + num(l,3) + ", logₐ(uv) ≈ " + num(r,3) + ". Абсциссы совпадают.";
  }
}
}
]
