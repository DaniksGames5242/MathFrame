[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float u = 4; float ok = 0;
string info = "";
func f(x) = x > 0 && a > 0 && a != 1 ? log(x)/log(a) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "аргумент u"; variable = u; min = -2; max = 8; step = 0.5; default = 4 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0 || a == 1) { info = "Основание недопустимо: требуется a > 0 и a ≠ 1."; }
else {
  if (u <= 0) { info = "Аргумент u ≤ 0: действительный логарифм не определён."; }
  else {
    float z = log(u)/log(a); P.pos.x = u; P.pos.y = z; ok = 1;
    info = "logₐ(u) ≈ " + num(z,3) + " при a = " + num(a,1) + ", u = " + num(u,1) + ". Проверка: a в этой степени ≈ " + num(pow(a,z),3) + ".";
  }
}
}
]
