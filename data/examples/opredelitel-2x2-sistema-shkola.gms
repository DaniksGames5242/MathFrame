[
description = "{info}"
field width = 12; field height = 10; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
float k = 2; float b = 6; string info = ""; float last = -100;
draw Graph { name = "parallelogram"; graph = "para"; nodeColor = #3b82f6; nodeRadius = 4; edgeWidth = 3; labels = false; interactive = false; showWeights = false }
new UI { type = slider; label = "второй коэффициент k"; variable = k; min = -2; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "правая часть b"; variable = b; min = 0; max = 8; step = 1; default = 6 }
Function n(v,d) { if(v < 0){return "−"+format(-v,d);} return format(v,d); }
Update {
  if (k != last) {
   last = k; para = newGraph(); addNode(para,"O",[0,0]); addNode(para,"U",[1,1]); addNode(para,"V",[1,k]); addNode(para,"W",[2,1+k]);
   addEdge(para,"O","U",1,"#3b82f6"); addEdge(para,"O","V",1,"#f97316"); addEdge(para,"U","W",1,"#f97316"); addEdge(para,"V","W",1,"#3b82f6");
  }
  float d = k-1; float dx = 4*k-b; float dy = b-4;
  info = "Система x + y = 4, x + ("+n(k,0)+")y = "+n(b,0)+". det = "+n(d,0)+", площадь = "+n(abs(d),0)+".";
  if (d == 0) {
   if (b == 4) { info = info + " Уравнения совпадают: бесконечно много решений (вся прямая x + y = 4)."; }
   else { info = info + " При одинаковой левой части правые различаются: решений нет."; }
  }
  else {
   info = info + " Δx = "+n(dx,0)+", Δy = "+n(dy,0)+". Единственное решение: x = "+n(dx/d,2)+", y = "+n(dy/d,2)+".";
  }
}
]
