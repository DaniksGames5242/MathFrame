[
description = "{info}"
field width = 10; field height = 8;
camera type = fixed; drag smoothing = 0;
float a = 8; float b = 2; float m = 3; float n = 1; string info = "";
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 30; labels = false; interactive = false }
new UI { type = slider; label = "a"; variable = a; min = -8; max = 8; step = 1; default = 8 }
new UI { type = slider; label = "b"; variable = b; min = -8; max = 8; step = 1; default = 2 }
new UI { type = slider; label = "степень m"; variable = m; min = 0; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "степень n"; variable = n; min = 0; max = 4; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function sup(v) { if (v == 0) { return ""; } if (v == 1) { return "x"; } if (v == 2) { return "x²"; } if (v == 3) { return "x³"; } return "x⁴"; }
Update {
  g = newGraph();
  if (b == 0) { info = "При b = 0 знаменатель нулевой, деление не определено."; }
  else {
    float x = 2; float k = a / b; float e = m - n; float v = k * pow(x,e);
    float h = max(-3,min(3,v / 20));
    addNode(g, "p0", [0,0]); addNode(g, "p1", [0,h]); addEdge(g, "p0", "p1", 1, "#3b82f6");
    string status = "Частное — одночлен (или нуль при a = 0).";
    if (e < 0 && a != 0) { status = "Отрицательный показатель: результат не одночлен, x остаётся в знаменателе."; }
    if (n > 0) { status = status + " В исходной дроби x ≠ 0."; }
    info = "Коэффициент a/b = " + num(a,0) + "/" + num(b,0) + ", разность показателей m − n = " + num(e,0) + ". " + status + " При x = 2 частное ≈ " + num(v,2) + ".";
  }
}
]
