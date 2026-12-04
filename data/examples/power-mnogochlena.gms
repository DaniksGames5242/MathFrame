[
description = "{info}"
field width = 10; field height = 6;
camera type = fixed; drag smoothing = 0;
float A = 2; float m = 3; float B = -1; float n = 4; string info = ""; float g = 0;
Function bar(k, x, v, c) { addNode(g, k + "0", [x, -2]); addNode(g, k + "1", [x, -2 + v]); addEdge(g, k + "0", k + "1", 1, c); }
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 26; labels = false; interactive = false }
new UI { type = slider; label = "показатель m (при A)"; variable = m; min = 0; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "коэффициент A"; variable = A; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "показатель n (при B)"; variable = n; min = 0; max = 4; step = 1; default = 4 }
new UI { type = slider; label = "коэффициент B"; variable = B; min = -3; max = 3; step = 1; default = -1 }
Update {
  g = newGraph();
  if (m == n) {
    float S = A+B;
    if (S != 0) { bar("s", 0, m, "#22c55e"); info = "Показатели совпали, общий коэффициент A + B = " + format(S,0) + ". Степень многочлена равна " + format(m,0) + "."; }
    else { info = "Показатели совпали, общий коэффициент A + B = 0. Получился нулевой многочлен; степень не определена."; }
  } else {
    if (A != 0) { bar("a", -2, m, "#3b82f6"); }
    if (B != 0) { bar("b", 2, n, "#f59e0b"); }
    float d = -1; if (A != 0) { d = m; } if (B != 0) { d = max(d,n); }
    if (d < 0) { info = "Оба коэффициента нулевые. Степень не определена."; }
    else { info = "Показатели различны; наибольший показатель среди ненулевых членов равен " + format(d,0) + ". Это степень многочлена."; }
  }
}
]
