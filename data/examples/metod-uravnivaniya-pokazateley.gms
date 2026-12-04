[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float k = 3; float ok = 0;
string info = "";
func f(x) = a > 0 ? pow(a,x+1) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
func g(x) = a > 0 ? pow(a,k-x) : sqrt(-1);
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 1200; grid = false; color = #f59e0b; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "параметр k"; variable = k; min = -4; max = 6; step = 1; default = 3 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0) { info = "Основание ≤ 0. Уравнивание показателей для стандартной действительной степени неприменимо."; }
else {
  if (a == 1) { info = "При a = 1 обе стороны равны 1: подходит любой действительный x."; }
  else {
    float x0 = (k-1)/2; P.pos.x = x0; P.pos.y = pow(a,x0+1); ok = 1;
    info = "При a = " + num(a,1) + " функция " + (a < 1 ? "убывает" : "возрастает") + ", но равные значения дают равные показатели: x + 1 = k − x, x = " + num(x0,1) + ".";
  }
}
}
]
