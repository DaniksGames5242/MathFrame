[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float a = 1; float b = -2; float c = -3; string info = "";
func f(x) = a * x * x + b * x + c;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "a"; variable = a; min = -2; max = 2; step = 0.1; default = 1 }
new UI { type = slider; label = "b"; variable = b; min = -6; max = 6; step = 0.1; default = -2 }
new UI { type = slider; label = "c"; variable = c; min = -6; max = 6; step = 0.1; default = -3 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Function term(x, d) { if (x < 0) { return " − " + format(-x, d); } return " + " + format(x, d); }
Update {
  if (abs(a) < 0.0001) { info = "При a = 0 график — прямая, вершины параболы нет."; }
  else {
  float xsym = -b / (2 * a);
  float yver = a * xsym * xsym + b * xsym + c;
  info = "y = " + num(a, 1) + "·x²" + term(b, 1) + "·x" + term(c, 1) + ": вершина (" + format(xsym, 1) + ", " + format(yver, 1) + "), ось x = " + format(xsym, 1) + ".";
  }
}
]
