[
description = "{info}"
field width = 10; field height = 6;
camera type = fixed;

draw Graph { name = "a"; graph = "axis"; edgeColor = #94a3b8; edgeWidth = 1.5; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 2 }
draw Graph { name = "g"; graph = "curve"; edgeColor = #3b82f6; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 8 }
draw Graph { name = "h"; graph = "fill"; edgeColor = #f59e0b; edgeWidth = 3; edgeCap = butt; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Text { name = "zero"; pos = (0, -2.45); text = "0"; size = 0.8 }
draw Text { name = "plus"; pos = (zz, -2.45); text = format(zz, 1); size = 0.8; active = zz >= 0.5; color = #f59e0b }
draw Text { name = "minus"; pos = (-zz, -2.45); text = "−" + format(zz, 1); size = 0.8; active = zz >= 0.5 && mode == "center"; color = #f59e0b }

new UI { type = slider; label = "порог z"; variable = zz; min = 0; max = 3; step = 0.1; default = 1 }
new UI { type = select; label = "событие"; variable = mode; options = ("center", "tail"); labels = ("Между −z и z", "Правый хвост"); default = "center" }

float zz = 1; float prev = -1; string mode = "center"; string pm = ""; string info = "";
Function density(x) { return exp(-x * x / 2) / 2.506628274631; }
Function y(x) { return -2 + 11 * density(x); }
Update {
 if (prev < 0) {
  axis = newGraph(); curve = newGraph();
  addNode(axis, "l", [-4.6, -2]); addNode(axis, "r", [4.6, -2]); addEdge(axis, "l", "r");
  repeat (181) { float x = -4.5 + 0.05 * i; addNode(curve, "x" + format(i, 0), [x, y(x)]); }
  repeat (180) { addEdge(curve, "x" + format(i, 0), "x" + format(i + 1, 0)); }
 }
 if (prev != zz || pm != mode) {
  float w = zz / 300; float j = density(0) + density(zz);
  repeat (150) { j = j + 4 * density((2 * i + 1) * w); }
  repeat (149) { j = j + 2 * density((2 * i + 2) * w); }
  j = j * w / 3;
  float phi = 0.5 + j;
  float lo = -zz; float hi = zz; float a = 2 * j; string event = "P(−z ≤ Z ≤ z)";
  if (mode == "tail") { lo = zz; hi = 4.5; a = 0.5 - j; event = "P(Z > z)"; }
  fill = newGraph();
  if (hi > lo) {
   repeat (round((hi - lo) / 0.04) + 1) { float x = min(hi, lo + i * 0.04); string k = format(i, 0); addNode(fill, "a" + k, [x, -2]); addNode(fill, "b" + k, [x, y(x)]); addEdge(fill, "a" + k, "b" + k); }
  }
  info = "**Стандартное нормальное распределение** N(0; 1): среднее 0, стандартное отклонение 1. При z = " + format(zz, 1) + " функция распределения Φ(z) = P(Z ≤ z) ≈ " + format(phi, 4) + ".\n\nЖёлтая область: **" + event + " ≈ " + format(a, 4) + "**. Площадь не равна высоте синей кривой.";
  if (mode == "tail") { info = info + " Правая область продолжается за окном графика; число учитывает весь хвост."; }
  if (zz == 0 && mode == "center") { info = info + " Одна точка имеет вероятность 0."; }
  prev = zz; pm = mode;
 }
}
]
