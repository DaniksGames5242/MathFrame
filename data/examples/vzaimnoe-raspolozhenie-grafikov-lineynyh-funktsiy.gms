[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float k2 = 2; string info = "";
func f(x) = x + 1;
func g(x) = k2 * x - 1;
draw Function { name = "g0"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #f59e0b; thickness = 2 }
draw Function { name = "g1"; f = "g"; xmin = -10; xmax = 10; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "k₂"; variable = k2; min = 0.5; max = 3; step = 0.1; default = 2 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  string start = "Оранжевая прямая y = x + 1, синяя y = " + format(k2, 1) + "x − 1. ";
  if (abs(k2 - 1) < 0.0001) { info = start + "Одинаковый наклон, разные свободные члены: прямые параллельны."; }
  else {
    float x0 = 2 / (k2 - 1);
    info = start + "Разные наклоны: точка пересечения (" + num(x0, 2) + "; " + num(x0 + 1, 2) + ").";
  }
}
]
