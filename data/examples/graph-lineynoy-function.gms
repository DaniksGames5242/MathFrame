[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float k = 1.5; float b = 2; string info = "";
func f(x) = k * x + b;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "k (коэффициент наклона)"; variable = k; min = -3; max = 3; step = 0.1; default = 1.5 }
new UI { type = slider; label = "b (сдвиг)"; variable = b; min = -5; max = 5; step = 0.1; default = 2 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Function term(x, d) { if (x < 0) { return " − " + format(-x, d); } return " + " + format(x, d); }
Update {

  string mon = "растёт"; if (k < 0) { mon = "падает"; }
  if (abs(k) < 0.0001) { info = "При k = 0 график горизонтален: y = " + num(b, 1) + "."; }
  else { info = "Прямая y = " + num(k, 1) + "·x" + term(b, 1) + " " + mon + " с крутизной " + format(abs(k), 1) + "."; }
}
]
