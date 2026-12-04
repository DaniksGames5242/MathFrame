[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed;
float n = 50; float m = 32; string info = "";
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 40; labels = false; interactive = false }
new UI { type = slider; label = "число испытаний n"; variable = n; min = 10; max = 200; step = 1; default = 50 }
new UI { type = slider; label = "число успехов m"; variable = m; min = 0; max = 200; step = 1; default = 32 }
Function bar(k, x, v, c) { addNode(g, k + "0", [x, -4]); addNode(g, k + "1", [x, -4 + 8 * v]); addEdge(g, k + "0", k + "1", 1, c); }
Update {
  float observed = min(m, n); float w = observed / n;
  g = newGraph(); bar("a", 0, w, "#3b82f6");
  info = "Испытаний n = " + format(n, 0) + ", успехов = " + format(observed, 0) + ". Относительная частота = " + format(w, 3) + ". Это доля наблюдений, а не точная вероятность."; if (m > n) { info = info + " При m > n использовано m = n: успехов не может быть больше, чем испытаний."; }
}
]
