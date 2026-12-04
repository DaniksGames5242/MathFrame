[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float k = 1; float b = 2; float ok = 0;
string info = "";
func f(x) = a > 0 ? pow(a,k*x) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
func g(x) = b;
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #f59e0b; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "коэффициент k"; variable = k; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "правая часть b"; variable = b; min = -1; max = 5; step = 0.5; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0) { info = "Основание a ≤ 0: стандартная действительная показательная функция не задана."; }
else {
  if (a == 1 || k == 0) {
    if (b == 1) { info = "Левая часть постоянна и равна 1: решения — все x."; }
    else { info = "Левая часть постоянна и равна 1; решений нет."; }
  } else {
    if (b <= 0) { info = "Показательная степень положительна, а b ≤ 0. Решений нет."; }
    else { float x0 = log(b)/log(a)/k; P.pos.x = x0; P.pos.y = b; ok = 1; info = "Единственный корень x = logₐ(b)/k ≈ " + num(x0,3) + "."; }
  }
}
}
]
