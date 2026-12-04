[
description = "{info}"
field width = 10; field height = 8;
camera type = fixed;
float m = 3.2; float k = 5; string info = "";
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 30; labels = false; interactive = false }
new UI { type = slider; label = "мантисса m"; variable = m; min = 1; max = 9.9; step = 0.1; default = 3.2 }
new UI { type = slider; label = "порядок k"; variable = k; min = -6; max = 6; step = 1; default = 5 }
Function signed(v,d) { if(v < 0){return "−" + format(abs(v),d);} return format(v,d); }
Update {
  g = newGraph(); addNode(g, "p0", [0, 0]); addNode(g, "p1", [0, k / 2]); addEdge(g, "p0", "p1", 1, "#3b82f6");
  float val = m * pow(10,k); info = format(m,1) + " × 10 в степени " + signed(k,0) + " = " + format(val,7) + ". Столбик показывает сам показатель, а не значение числа. Отрицательный показатель означает деление на степень 10.";
}
]
