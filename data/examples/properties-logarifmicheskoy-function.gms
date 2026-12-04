[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float ok = 0;
string info = "";
func f(x) = x > 0 && a > 0 && a != 1 ? log(x)/log(a) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new Point { name = "Q"; pos = (2, 1); dynamic = false; collision = false; color = #22c55e; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0 || a == 1) { info = "Основание недопустимо. Нельзя сравнивать значения такого логарифма."; }
else {
  float p = log(0.5)/log(a); float q = log(2)/log(a);
  ok = 1; P.pos.x = 0.5; P.pos.y = p; Q.pos.x = 2; Q.pos.y = q;
  string cmp = "возрастает"; if (a < 1) { cmp = "убывает"; }
  info = "При a = " + num(a,1) + " функция " + cmp + ". f(0,5) ≈ " + num(p,3) + ", f(1) = 0, f(2) ≈ " + num(q,3) + ". У x ≤ 0 значений нет.";
}
}
]
