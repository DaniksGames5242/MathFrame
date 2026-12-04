[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed;
drag smoothing = 0;
string info = "";

float n = 4; float m = 5;
new UI { type = slider; label = "предметов в ряду"; variable = n; min = 2; max = 8; step = 1; default = 4 }
new UI { type = slider; label = "число рядов"; variable = m; min = 2; max = 8; step = 1; default = 5 }
draw Graph { name = "grid"; graph = "g"; nodeColor = #3b82f6; nodeRadius = 9; labels = false; interactive = false }
Update {
  g = newGraph();
  repeat (n * m) {
    float row = floor(i / n); float col = i - row * n;
    addNode(g, "chair"+format(i,0), [(col - (n-1)/2) * 1.15, ((m-1)/2 - row) * 1.05]);
  }
  info = "**Одинаковые ряды.** В каждом ряду " + format(n,0) + ", число рядов " + format(m,0) + ". Всего: " + format(n,0) + " × " + format(m,0) + " = " + format(n*m,0) + " предметов.";
}

]
