[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float b = 2; float ok = 0;
string info = "";
func f(x) = a > 0 ? pow(a,x)-b : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
func g(x) = a > 0 && pow(a,x)>b ? pow(a,x)-b : sqrt(-1);
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 1200; grid = false; color = #22c55e; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "порог b"; variable = b; min = -2; max = 5; step = 1; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0) { info = "Основание a ≤ 0 вне стандартной действительной показательной функции."; }
else {
  if (a == 1) { if (b < 1) { info = "При a = 1 левая часть равна 1; подходят все действительные x."; } else { info = "При a = 1 левая часть равна 1; решений нет."; } }
  else {
    if (b <= 0) { info = "Показательная степень положительна; при b ≤ 0 подходят все действительные x."; }
    else {
      float t = log(b)/log(a); P.pos.x = t; P.pos.y = 0; ok = 1;
      info = "Граница logₐ(b) ≈ " + num(t,3) + ". " + (a < 1 ? "При 0 < a < 1 знак меняется: x < logₐ(b)." : "При a > 1 знак сохраняется: x > logₐ(b).");
    }
  }
}
}
]
