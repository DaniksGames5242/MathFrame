[
description = "{info}"
field width = 12; field height = 8;
camera type = fixed; drag smoothing = 0;
float A = 2; float k = 3; string info = ""; float g = 0;
Function bar(name, x, v, c) { addNode(g, name + "0", [x, -3]); addNode(g, name + "1", [x, -3 + v]); addEdge(g, name + "0", name + "1", 1, c); }
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 30; labels = false; interactive = false }
new UI { type = slider; label = "множитель A"; variable = A; min = 1; max = 5; step = 1; default = 2 }
new UI { type = slider; label = "k"; variable = k; min = -4; max = 4; step = 1; default = 3 }
Update {

  g = newGraph(); bar("a", -3, A * (k + 4) / 5, "#3b82f6"); bar("b", 0, A / 5, "#f59e0b"); bar("c", 3, A * k / 5, "#22c55e");
  string sub = "x"; if (k != 0) { sub = "x " + (k > 0 ? "+ " : "− ") + format(abs(k),0); }
  info = "Вынесли общий множитель: " + format(A,0) + "x²(" + sub + "), A = " + format(A,0) + ", k = " + format(k,0) + ".";
  if (k == 0) { info = info + " При k = 0 второй член исчезает, остаётся " + format(A,0) + "x³."; }
}
]
