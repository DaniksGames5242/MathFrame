[
description = "{info}"
field width = 12; field height = 8;
camera type = fixed;
float e1 = 3; float d1 = 2; float e2 = 4; float d2 = 3; string info = "";
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 30; labels = false; interactive = false }
draw Text { name = "l1"; pos = (-3, -3.5); text = "сотни"; size = 0.9 }
draw Text { name = "l2"; pos = (0, -3.5); text = "десятки"; size = 0.9 }
draw Text { name = "l3"; pos = (3, -3.5); text = "единицы"; size = 0.9 }
new UI { type = slider; label = "ед. первого"; variable = e1; min = 0; max = 9; step = 1; default = 3 }
new UI { type = slider; label = "дес. первого"; variable = d1; min = 0; max = 9; step = 1; default = 2 }
new UI { type = slider; label = "ед. второго"; variable = e2; min = 0; max = 9; step = 1; default = 4 }
new UI { type = slider; label = "дес. второго"; variable = d2; min = 0; max = 9; step = 1; default = 3 }
Function bar(k, x, v, c) { addNode(g, k + "0", [x, -3]); addNode(g, k + "1", [x, -3 + 6 * v / VMAX]); addEdge(g, k + "0", k + "1", 1, c); }
float VMAX = 20;
Update {
  float sumU = e1+e2;
  float carryT = floor(sumU/10); float units = sumU%10;
  float sumT = d1+d2+carryT;
  float hundreds = floor(sumT/10); float tens = sumT%10;
  float a = d1*10+e1; float b = d2*10+e2; float total = a+b;
  g = newGraph(); bar("a", -3, hundreds, "#3b82f6"); bar("b", 0, tens, "#f59e0b"); bar("c", 3, units, "#22c55e");
  info = format(a,0) + " + " + format(b,0) + " = " + format(total,0) + ". Единицы: " + format(e1,0) + "+" + format(e2,0) + "=" + format(sumU,0) + ", перенос в десятки: " + format(carryT,0) + ". Десятки с переносом: " + format(sumT,0) + ", перенос в сотни: " + format(hundreds,0) + ".";
}
]
