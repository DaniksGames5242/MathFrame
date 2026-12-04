[
description = "{info}"
field width = 12; field height = 8;
camera type = fixed;
float A = 200; float p = 30; string info = ""; float r = 0; string mode = "part";
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 30; labels = false; interactive = false }
draw Text { name = "l1"; pos = (-3, -3.5); text = "целое A"; size = 0.9 }
draw Text { name = "l2"; pos = (0, -3.5); text = "p% от A"; size = 0.9 }
draw Text { name = "l3"; pos = (3, -3.5); text = "остаток"; size = 0.9 }
new UI { type = slider; label = "число A"; variable = A; min = 10; max = 500; step = 10; default = 200 }
new UI { type = slider; label = "процент p"; variable = p; min = 1; max = 100; step = 1; default = 30 }
new UI { type = select; label = "Что ищем"; variable = mode; options = ("part", "whole", "rate"); labels = ("Часть", "Целое", "Процент"); default = "part" }
Function bar(k, x, v, c) { addNode(g, k + "0", [x, -3]); addNode(g, k + "1", [x, -3 + 6 * v / VMAX]); addEdge(g, k + "0", k + "1", 1, c); }
float VMAX = 500;
Update {
  r = A * p / 100;
  g = newGraph(); bar("a", -3, A, "#3b82f6"); bar("b", 0, r, "#f59e0b"); bar("c", 3, A - r, "#22c55e");
  info = format(p, 0) + "% от " + format(A, 0) + " = " + format(A, 0) + " × " + format(p, 0) + "/100 = **" + format(r, 1) + "**.";
  if (mode == "whole") { info = "Целое: " + format(r,1) + " ÷ (" + format(p,0) + "/100) = " + format(A,0) + ". Известны часть и процент."; }
  if (mode == "rate") { info = "Процент: " + format(r,1) + " ÷ " + format(A,0) + " × 100% = " + format(p,0) + "%. Известны часть и целое."; }
}
]
