[
description = "{info}"
field width = 12; field height = 8;
camera type = fixed;
float a = 27; float b = 15; string info = ""; float tweak = 0;
new UI { type = slider; label = "a"; variable = a; min = 0; max = 50; step = 1; default = 27 }
new UI { type = slider; label = "b"; variable = b; min = 0; max = 50; step = 1; default = 15 }
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 30; labels = false; interactive = false }
draw Text { name = "l1"; pos = (-3, -3.6); text = "записанный итог"; size = 0.9 }
draw Text { name = "l2"; pos = (3, -3.6); text = "обратное действие"; size = 0.9 }
new UI { type = slider; label = "Изменить записанную сумму"; variable = tweak; min = -5; max = 5; step = 1; default = 0 }
Function bar(k, x, v, c) { addNode(g, k + "0", [x, -3]); addNode(g, k + "1", [x, -3 + 5.4 * v / 100]); addEdge(g, k + "0", k + "1", 1, c); }
Update {
  float total = a + b; float back = total - b;
  float declared = max(0,total+tweak); float reconstructed = declared-b;
  g = newGraph(); bar("a2", -3, declared, "#3b82f6"); if (reconstructed >= 0) { bar("b2", 3, reconstructed, "#22c55e"); }
  info = "Записано: " + format(a,0) + " + " + format(b,0) + " = " + format(declared,0) + ". Обратное действие: " + format(declared,0) + " − " + format(b,0) + " = " + format(reconstructed,0) + ".";
  if (declared == total) { info = info + " Совпадает с первым слагаемым."; }
  else { info = info + " Не совпадает с первым слагаемым " + format(a,0) + "."; }
}
]
