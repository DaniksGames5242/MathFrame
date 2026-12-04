[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float a = 2; string info = "";
func f(x) = -x + 3;
func g(x) = a * x - 1;
draw Function { name = "g0"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #f59e0b; thickness = 2 }
draw Function { name = "g1"; f = "g"; xmin = -10; xmax = 10; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "коэффициент a"; variable = a; min = -3; max = 3; step = 0.1; default = 2 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  string start = "Система: y = −x + 3 (оранжевая) и y = " + num(a, 1) + "x − 1 (синяя). ";
  if (abs(a + 1) < 0.0001) {
    info = start + "Прямые параллельны: одинаковый наклон, но -1 и 3 — разные пересечения с осью y. Решений нет.";
  } else {
    float x0 = 4 / (a + 1);
    info = start + "Точка пересечения: (" + num(x0, 2) + "; " + num(3 - x0, 2) + "). Это единственное решение.";
  }
}
]
