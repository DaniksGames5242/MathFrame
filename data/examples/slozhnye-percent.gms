[
description = "{info}"
field width = 16; field height = 8;
camera type = fixed;
float P = 200; float r = 5; float t = 3; string info = ""; float S = 0; float I = 0;
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 30; labels = false; interactive = false }
draw Text { name = "l1"; pos = (-4.2, -3.5); text = "исходно"; size = 0.9 }
draw Text { name = "l2"; pos = (0, -3.5); text = "простые"; size = 0.9 }
draw Text { name = "l3"; pos = (4.2, -3.5); text = "сложные"; size = 0.9 }
new UI { type = slider; label = "сумма P"; variable = P; min = 10; max = 500; step = 10; default = 200 }
new UI { type = slider; label = "ставка r%"; variable = r; min = 1; max = 15; step = 1; default = 5 }
new UI { type = slider; label = "время t лет"; variable = t; min = 1; max = 5; step = 1; default = 3 }
Function bar(k, x, v, c) { addNode(g, k + "0", [x, -3]); addNode(g, k + "1", [x, -3 + 6 * v / VMAX]); addEdge(g, k + "0", k + "1", 1, c); }
float VMAX = 1000;
Update {
  float coeff = pow(1 + r / 100, t);
  S = P * coeff;
  I = S - P;
  float simple = P * (1 + r*t/100);
  VMAX = max(S,max(simple,P))*1.12;
  g = newGraph(); bar("a", -4.2, P, "#3b82f6"); bar("b", 0, simple, "#f59e0b"); bar("c", 4.2, S, "#22c55e");
  info = "Периодов: " + format(t,0) + ". Простые проценты: итог " + format(simple,2) + ". Сложные проценты: итог " + format(S,2) + ". Разница: " + format(S-simple,2) + ". Суммы показаны до сотых.";
}
]
