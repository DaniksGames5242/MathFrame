[
description = "{info}"
field width = 12; field height = 8;
camera type = fixed;
float d1 = 8; float e1 = 7; float d2 = 3; float e2 = 2; string info = "";
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 30; labels = false; interactive = false }
draw Text { name = "l1"; pos = (-2, -3.5); text = "единицы"; size = 0.9 }
draw Text { name = "l2"; pos = (2, -3.5); text = "десятки"; size = 0.9 }
draw Text { name = "l3"; pos = (3, -3.5); text = ""; size = 0.9 }
new UI { type = slider; label = "дес. первого"; variable = d1; min = 3; max = 9; step = 1; default = 8 }
new UI { type = slider; label = "ед. первого"; variable = e1; min = 0; max = 9; step = 1; default = 7 }
new UI { type = slider; label = "дес. второго"; variable = d2; min = 1; max = 8; step = 1; default = 3 }
new UI { type = slider; label = "ед. второго"; variable = e2; min = 0; max = 9; step = 1; default = 2 }
Function bar(k, x, v, c) { addNode(g, k + "0", [x, -3]); addNode(g, k + "1", [x, -3 + 6 * v / VMAX]); addEdge(g, k + "0", k + "1", 1, c); }
float VMAX = 10;
Update {
  float a1 = d1 * 10 + e1;
  float a2 = d2 * 10 + e2;
  g = newGraph();
  if (a2 > a1) { info = format(a1,0) + " − " + format(a2,0) + ": второе число больше первого. В этой модели считаем только неотрицательные остатки."; }
  else {
    float r = a1-a2; float borrow = 0;
    if (e1 < e2) { borrow = 1; }
    float units = e1+10*borrow-e2; float tens = d1-borrow-d2;
    bar("a", -2, units, "#3b82f6"); bar("b", 2, tens, "#f59e0b");
    string step = "Размен не нужен.";
    if (borrow == 1) { step = "Разменяли десяток: единиц стало " + format(e1+10,0) + ", десятков осталось " + format(d1-1,0) + "."; }
    info = format(a1,0) + " − " + format(a2,0) + " = " + format(r,0) + ". " + step + " Проверка: " + format(r,0) + " + " + format(a2,0) + " = " + format(a1,0) + ".";
  }
}
]
