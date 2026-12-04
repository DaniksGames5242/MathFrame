[
description = "{info}"
field width = 17; field height = 10; camera type = fixed;
float n = 14; float key = -1; string info = "";
draw Graph { name = "grid"; graph = "g"; nodeColor = #f59e0b; nodeRadius = 8; labels = false; interactive = false; edgeWidth = 4 }
draw Text { name = "T"; pos = (-4,-3.3); text = "пучки по 10"; size = 0.9 }
draw Text { name = "U"; pos = (4,-3.3); text = "отдельные палочки"; size = 0.8 }
new UI { type = slider; label = "Число"; variable = n; min = 0; max = 20; step = 1; default = 14 }
Update {
  if (key != n) {
    g = newGraph();
    float d = floor(n/10); float e = n%10;
    repeat (d) {
      float y = 2-i*2.7;
      float prefix = i * 10;
      repeat(10) {
        float j = i;
        addNode(g, "a"+format(prefix+j,0), [-7+0.6*j,y]);
        addNode(g, "b"+format(prefix+j,0), [-7+0.6*j,y-1.6]);
        addEdge(g, "a"+format(prefix+j,0), "b"+format(prefix+j,0), 1, "#3b82f6");
      }
    }
    repeat(e) {
      addNode(g, "u"+format(i,0), [2+0.55*i,2]);
      addNode(g, "v"+format(i,0), [2+0.55*i,0.4]);
      addEdge(g, "u"+format(i,0), "v"+format(i,0), 1, "#f59e0b");
    }
    info = "Число " + format(n,0) + ": десятков " + format(d,0) + ", единиц " + format(e,0) + ". " + format(n,0) + " = " + format(d*10,0) + " + " + format(e,0) + ".";
    if (n == 0) { info = "Число 0: нет ни десятков, ни единиц."; }
    key=n;
  }
}
]
