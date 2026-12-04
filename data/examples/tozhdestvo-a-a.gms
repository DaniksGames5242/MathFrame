[
description = "{info}"
field width = 12;
field height = 6;
camera type = fixed;
float x = -2;
string info = "";
draw Graph { name = "axes"; graph = "axesData"; edgeWidth = 1; nodeRadius = 0; labels = false; interactive = false }
new Point { name = "X"; pos = (-2, 1); dynamic = false; collision = false; color = #3b82f6 }
new Point { name = "M"; pos = (2, -1); dynamic = false; collision = false; color = #f59e0b }
draw Text { name = "inputLabel"; pos = (0, 2.2); text = "Исходное число x"; size = 0.72 }
draw Text { name = "outputLabel"; pos = (0, -2.2); text = "Корень из x²"; size = 0.72 }
draw Text { name = "zeroUpper"; pos = (0, 0.55); text = "0"; size = 0.52 }
draw Text { name = "zeroLower"; pos = (0, -1.45); text = "0"; size = 0.52 }
new UI { type = slider; label = "Исходное число x"; variable = x; min = -5; max = 5; step = 1; default = -2 }
Start {
  axesData = newGraph();
  addNode(axesData, "u1", [-5.5, 1]); addNode(axesData, "u2", [5.5, 1]); addEdge(axesData, "u1", "u2");
  addNode(axesData, "l1", [-5.5, -1]); addNode(axesData, "l2", [5.5, -1]); addEdge(axesData, "l1", "l2");
  addNode(axesData, "t1", [0, 0.87]); addNode(axesData, "t2", [0, 1.13]); addEdge(axesData, "t1", "t2");
  addNode(axesData, "t3", [0, -1.13]); addNode(axesData, "t4", [0, -0.87]); addEdge(axesData, "t3", "t4");
}
Update {
  X.pos.x = x;
  M.pos.x = abs(x);
  info = "x = " + format(x, 0) + "; x² = " + format(x*x, 0) + "; √(x²) = " + format(abs(x), 0) + " = |x|. Измени знак x и сравни положения точек.";
}
]
