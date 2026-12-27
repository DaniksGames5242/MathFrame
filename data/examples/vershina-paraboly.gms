[
description = "{vertexInfo()}"
field width = 20; field height = 12;
camera type = fixed; drag smoothing = 0;
float a = 1; float h = 2; float k = 1;
new Publish { name = "a"; value = a }
new Publish { name = "h"; value = h }
new Publish { name = "k"; value = k }
func f(x) = a * (x - h) * (x - h) + k;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "a"; variable = a; min = -2; max = 2; step = 0.1; default = 1 }
new UI { type = slider; label = "h (по x)"; variable = h; min = -5; max = 5; step = 0.1; default = 2 }
new UI { type = slider; label = "k (по y)"; variable = k; min = -5; max = 5; step = 0.1; default = 1 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Function term(x, d) { if (x < 0) { return " − " + format(-x, d); } return " + " + format(x, d); }
Function vertexInfo() {
  if (abs(a) < 0.0001) { return "При a = 0 график горизонтален. Вершины параболы нет."; }
  return "Вершина параболы y = " + num(a, 1) + "·(x" + term(-h, 1) + ")²" + term(k, 1) + " находится в точке (" + num(h, 1) + ", " + num(k, 1) + ").";
}
]
