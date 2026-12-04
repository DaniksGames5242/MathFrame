[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float k = 2; float b = 1; string info = "";
func idn(x) = x;
func f(x) = k * x + b;
Function back(x) { if (k == 0) { return 0; } return (x - b) / k; }
func g(x) = back(x);
draw Function { name = "g0"; f = "idn"; xmin = -10; xmax = 10; grid = true; thickness = 1 }
draw Function { name = "g1"; f = "f"; xmin = -10; xmax = 10; color = #3b82f6; thickness = 3 }
draw Function { name = "g2"; f = "g"; xmin = -10; xmax = 10; color = #f59e0b; thickness = 3; active = k != 0 }
new UI { type = slider; label = "k"; variable = k; min = -3; max = 3; step = 0.1; default = 2 }
new UI { type = slider; label = "b"; variable = b; min = -5; max = 5; step = 0.1; default = 1 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Function term(x, d) { if (x < 0) { return " − " + format(-x, d); } return " + " + format(x, d); }
Update {
  if (k == 0) { info = "k = 0: обратной функции нет. Все x переходят в одно число; его прообраз нельзя выбрать однозначно."; } else {
  info = "Синий график — f, оранжевый — f⁻¹. f(1) = " + num(k + b, 1) + ", f⁻¹(" + num(k + b, 1) + ") = 1. Графики симметричны относительно y = x."; }
}
]
