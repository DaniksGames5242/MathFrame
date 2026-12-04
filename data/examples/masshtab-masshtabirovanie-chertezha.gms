[
description = "{info}"
field width = 12; field height = 8;
camera type = fixed;
float L = 20; float m = 200; float d = 0; string info = "";
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 26; labels = false; interactive = false }
draw Text { name = "l1"; pos = (-3, -3.5); text = "1:200"; size = 0.9 }
draw Text { name = "l2"; pos = (3, -3.5); text = "выбранный масштаб"; size = 0.9 }
new UI { type = slider; label = "размер на объекте, м"; variable = L; min = 1; max = 50; step = 1; default = 20 }
new UI { type = slider; label = "знаменатель масштаба (1:m)"; variable = m; min = 10; max = 1000; step = 10; default = 200 }
Function bar(k, x, v, vmax, c) { addNode(g, k + "0", [x, -3]); addNode(g, k + "1", [x, -3 + 6 * v / vmax]); addEdge(g, k + "0", k + "1", 1, c); }
Update {
  d = L*100/m;
  float ref = L/2;
  float range = max(d,ref);
  g = newGraph(); bar("ref", -3, ref, range, "#3b82f6"); bar("current", 3, d, range, "#f59e0b");
  info = "**Масштаб 1 : " + format(m,0) + ".** Размер объекта " + format(L,0) + " м = " + format(L*100,0) + " см. На чертеже: " + format(L*100,0) + " : " + format(m,0) + " = " + format(d,2) + " см. Для сравнения, в масштабе 1 : 200 та же деталь занимает " + format(ref,2) + " см. Обе высоты на экране используют общую условную шкалу.";
}
]
