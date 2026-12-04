[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float b = 1; float ok = 0;
string info = "";
func f(x) = x > 1 && a > 0 && a != 1 ? log(x-1)/log(a)-b : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
func g(x) = x > 1 && a > 0 && a != 1 && log(x-1)/log(a)>b ? log(x-1)/log(a)-b : sqrt(-1);
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 1200; grid = false; color = #22c55e; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "порог b"; variable = b; min = -2; max = 3; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0 || a == 1) { info = "Основание недопустимо: для логарифма нужны a > 0 и a ≠ 1."; }
else {
  float t = 1+pow(a,b); P.pos.x = t; P.pos.y = 0; ok = 1;
  if (a > 1) { info = "ОДЗ: x > 1. При a > 1 знак сохраняется: x > 1 + aᵇ; граница ≈ " + num(t,3) + "."; }
  else { info = "ОДЗ: x > 1. При 0 < a < 1 знак меняется: 1 < x < 1 + aᵇ; правая граница ≈ " + num(t,3) + "."; }
}
}
]
