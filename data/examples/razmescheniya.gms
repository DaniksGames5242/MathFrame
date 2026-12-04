[
description = "{info}"
field width = 14; field height = 9;
camera type = fixed; drag smoothing = 0;
float n = 6; float k = 3; string info = "";
draw Graph { name = "gb"; graph = "g"; nodeRadius = 0; edgeWidth = 40; labels = false; interactive = false }
new UI { type = slider; label = "n"; variable = n; min = 3; max = 8; step = 1; default = 6 }
new UI { type = slider; label = "k"; variable = k; min = 1; max = 8; step = 1; default = 3 }
Function fact(n) { float r = 1; repeat (10) { if (i < n) { r = r * (i + 1); } } return r; }
Update {
  float val = 0; if (k <= n) { val = fact(n) / fact(n - k); }
  float rep = pow(n,k);
  g = newGraph(); addNode(g, "x0", [0, -3.5]); addNode(g, "x1", [0, -3.5 + 6 * log(1 + val) / log(40321)]); addEdge(g, "x0", "x1", 1, "#3b82f6");
  info = "n = " + format(n,0) + ", k = " + format(k,0) + ". Без повторений: " + format(val,0) + "; с повторениями: nᵏ = " + format(rep,0) + ".";
  if (k > n) { info = info + " Когда k > n, без повторений разместить предметы невозможно."; }
  info = info + " Синий столбец показывает число вариантов без повторений по логарифмической шкале.";
}
]
