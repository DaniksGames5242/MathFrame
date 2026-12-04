[
description = "{info}"
field width = 10; field height = 8;
camera type = fixed;
float a = -3; float b = 2; float key = -999; string info = "";
func f(x) = x;
draw Function { name = "gf"; f = "f"; xmin = -5; xmax = 5; grid = true; color = #3b82f6; thickness = 3 }
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 5; labels = false; interactive = false; showWeights = false }
new UI { type = slider; label = "начальный предел a"; variable = a; min = -4; max = 4; step = 0.1; default = -3 }
new UI { type = slider; label = "конечный предел b"; variable = b; min = -4; max = 4; step = 0.1; default = 2 }
new UI { name = "sym"; type = button; label = "От −2 до 2"; action = "a = -2; b = 2" }
new UI { name = "reverse"; type = button; label = "От 2 до −1"; action = "a = 2; b = -1" }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Update {
  float lo = min(a,b); float hi = max(a,b);
  float up = (pow(max(0,hi), 2) - pow(max(0,lo), 2))/2;
  float down = (pow(min(0,lo), 2) - pow(min(0,hi), 2))/2;
  if (key != a * 1000 + b) {
    g = newGraph(); float h = (hi - lo) / 24;
    repeat (24) {
      float x = lo + (i + 0.5) * h;
      addNode(g, "p" + format(i, 0), [x, 0]); addNode(g, "q" + format(i, 0), [x, x]);
      if (x >= 0) { addEdge(g, "p" + format(i, 0), "q" + format(i, 0), 1, "#22c55e"); }
      else { addEdge(g, "p" + format(i, 0), "q" + format(i, 0), 1, "#f59e0b"); }
    }
    key = a * 1000 + b;
  }
  float total = (b * b - a * a)/2;
  info = "**Площадь со знаком для y=x.** a = " + num(a,1) + ", b = " + num(b,1) + ". Зелёная часть над осью: " + format(up,2) + ", оранжевая под осью: " + format(down,2) + ".";
  if (a > b) { info = info + " Обратный порядок пределов меняет знак интеграла."; }
  info = info + " Поэтому интеграл = " + num(total,2) + ", обычная площадь = " + format(up + down,2) + ".";
}
]
