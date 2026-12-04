[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float k = 2; string info = "";
func f(x) = k * x;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "k"; variable = k; min = -4; max = 4; step = 0.1; default = 2 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  info = "k = " + num(k,1) + ". y(1) = " + num(k,1) + ", y(3) = " + num(3 * k,1) + ". Отношение y/x одинаково при x ≠ 0.";
  if (k == 0) { info = "k = 0: нулевая функция y = 0. В определении прямой пропорциональности в этой статье k ≠ 0."; }
}
]
