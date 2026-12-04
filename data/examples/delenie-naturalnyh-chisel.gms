[
description = "{info}"
field width = 12; field height = 8;
camera type = fixed;
float a = 60; float b = 5; string info = ""; float q = 0;
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 30; labels = false; interactive = false }
draw Text { name = "l1"; pos = (-3, -3.5); text = "Делимое"; size = 0.9 }
draw Text { name = "l2"; pos = (0, -3.5); text = "Делитель"; size = 0.9 }
draw Text { name = "l3"; pos = (3, -3.5); text = "Частное"; size = 0.9 }
new UI { type = slider; label = "делимое a"; variable = a; min = 10; max = 100; step = 5; default = 60 }
new UI { type = slider; label = "делитель b"; variable = b; min = 0; max = 10; step = 1; default = 5 }
Function bar(k, x, v, c) { addNode(g, k + "0", [x, -3]); addNode(g, k + "1", [x, -3 + 6 * v / VMAX]); addEdge(g, k + "0", k + "1", 1, c); }
float VMAX = 100;
Update {
  g = newGraph(); bar("a", -3, a, "#3b82f6"); bar("b", 0, b, "#f59e0b");
  if (b == 0) { info = "На ноль не делим. Ненулевое число не получается умножением нуля на какое-либо число."; }
  else {
    q = floor(a/b); float r = a-b*q; bar("c", 3, q, "#22c55e");
    if (r == 0) { info = format(a,0) + " : " + format(b,0) + " = " + format(q,0) + ". Деление без остатка."; }
    else { info = format(a,0) + " : " + format(b,0) + ": частное " + format(q,0) + ", остаток " + format(r,0) + ". " + format(b,0) + " × " + format(q,0) + " + " + format(r,0) + " = " + format(a,0) + "."; }
  }
}
]
