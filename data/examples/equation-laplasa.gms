[
description = "{info}"
field width = 13; field height = 10; camera type = fixed;
draw Graph { name = "bd"; graph = "boundary"; edgeColor = #94a3b8; edgeWidth = 2; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 1 }
draw Graph { name = "cir"; graph = "circle"; edgeColor = #3b82f6; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 2 }
draw Graph { name = "pos"; graph = "positive"; nodeColor = #f59e0b; nodeRadius = 4; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Graph { name = "neg"; graph = "negative"; nodeColor = #a855f7; nodeRadius = 4; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Text { name = "origin"; pos = (0.4,-0.4); text = "0"; size = 0.8 }
draw Text { name = "t"; pos = (-5.8,4.4); text = "Квадрат [−1;1]²; оранжевый — плюс, фиолетовый — минус"; size = 0.8; align = left }
new UI { type = select; label = "поле"; variable = mode; options = ("saddle","bowl"); labels = ("Седло x² − y²","Чаша x² + y²"); default = "saddle" }
new UI { type = slider; label = "радиус r"; variable = rr; min = 0.1; max = 0.9; step = 0.1; default = 0.5 }
float pi = 3.141592653589793; float rr = 0.5; float pr = -1; string mode = "saddle"; string prev = ""; string info = "";
Update {
 if (pr != rr || prev != mode) {
  boundary = newGraph(); circle = newGraph(); positive = newGraph(); negative = newGraph();
  addNode(boundary,"a",[-3.5,-3.5]); addNode(boundary,"b",[3.5,-3.5]); addNode(boundary,"c",[3.5,3.5]); addNode(boundary,"d",[-3.5,3.5]);
  addEdge(boundary,"a","b"); addEdge(boundary,"b","c"); addEdge(boundary,"c","d"); addEdge(boundary,"d","a");
  addNode(boundary,"x",[-3.5,0]); addNode(boundary,"xx",[3.5,0]); addEdge(boundary,"x","xx");
  addNode(boundary,"y",[0,-3.5]); addNode(boundary,"yy",[0,3.5]); addEdge(boundary,"y","yy");
  repeat (65) {
   float theta = 2*pi*i/64; float x = rr*cos(theta); float y = rr*sin(theta); string j = format(i,0);
   addNode(circle,"n"+j,[3.5*x,3.5*y]);
   if (i > 0) { addEdge(circle,"n"+format(i-1,0),"n"+j); }
  }
  repeat (24) {
   float theta = 2*pi*i/24; float x = rr*cos(theta); float y = rr*sin(theta); float u = x*x-y*y;
   if (mode == "bowl") { u = x*x+y*y; }
   if (u > 0.000001) { addNode(positive,"n"+format(i,0),[3.5*x,3.5*y]); }
   if (u < -0.000001) { addNode(negative,"n"+format(i,0),[3.5*x,3.5*y]); }
  }
  if (mode == "saddle") { info = "**Седло u = x² − y²:** Δu = 2 − 2 = 0. Радиус r = " + format(rr,2) + ". u(0,0) = 0 и среднее по окружности = **0,0000**: значения компенсируются. Это гармоническое поле."; }
  if (mode == "bowl") { info = "**Чаша u = x² + y²:** Δu = 2 + 2 = 4. Радиус r = " + format(rr,2) + ". u(0,0) = 0, но среднее по окружности = **" + format(rr*rr,4) + "**: везде на окружности u = r². Это не гармоническое поле."; }
  pr = rr; prev = mode;
 }
}
]
