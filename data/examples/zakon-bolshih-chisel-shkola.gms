[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
float n = 25; float series = 1; float key = -1; string info = "";
draw Graph { name = "axes"; graph = "gA"; nodeRadius = 0; edgeWidth = 2; labels = false; interactive = false }
draw Graph { name = "walk"; graph = "g"; nodeRadius = 0; edgeWidth = 3; labels = false; interactive = false }
new UI { type = slider; label = "число подбрасываний"; variable = n; min = 5; max = 200; step = 5; default = 25 }
new UI { type = slider; label = "номер серии"; variable = series; min = 1; max = 2; step = 1; default = 1 }
Function xx(t) { return -7 + 14 * t / 200; }
Function yy(f) { return -4 + 8 * f; }
draw Text { pos = (-7.15, 4.65); text = "доля орлов"; }
draw Text { pos = (-7.7, 0); text = "1/2"; }
draw Text { pos = (-7.5, 4); text = "1"; }
draw Text { pos = (-7.5, -4); text = "0"; }
draw Text { pos = (0, -4.7); text = "100"; }
draw Text { pos = (7, -4.7); text = "200"; }
Update {
  if (key != n * 10 + series) {
    gA = newGraph(); g = newGraph();
    addNode(gA, "lo", [-7, -4]); addNode(gA, "hi", [-7, 4]); addNode(gA, "right", [7, -4]);
    addEdge(gA, "lo", "hi"); addEdge(gA, "lo", "right");
    addNode(gA, "p0", [-7, 0]); addNode(gA, "p1", [7, 0]); addEdge(gA, "p0", "p1", 1, "#f59e0b");
    float seed = 13; if (series == 2) { seed = 29; }
    float heads = 0; float prev = 0;
    repeat (n) {
      float t = i + 1;
      seed = (16807 * seed) % 2147483647;
      if (seed < 1073741823.5) { heads = heads + 1; }
      if (t <= 10 || t % 5 == 0) {
        string id = "k" + format(t, 0);
        addNode(g, id, [xx(t), yy(heads / t)]);
        if (prev > 0) { addEdge(g, "k" + format(prev, 0), id, 1, "#3478ed"); }
        prev = t;
      }
    }
    info = "**Серия " + format(series, 0) + ":** орлов " + format(heads, 0) + " из " + format(n, 0) + ", доля " + format(heads / n, 3) + ". Жёлтая линия — вероятность орла 1/2. Синяя линия — частота по мере подбрасываний. Показаны две воспроизводимые компьютерные серии, а не доказательство закона.";
    key = n * 10 + series;
  }
}
]
