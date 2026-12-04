[
description = "{info}"
field width = 24; field height = 15; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
float h = 2; float k = 2; float m = 1; string info = ""; float state = -100;
draw Graph { name = "segments"; graph = "curve"; nodeRadius = 0; edgeWidth = 2; labels = false; interactive = false; showWeights = false }
draw Graph { name = "vertical"; graph = "verticalLine"; nodeRadius = 0; edgeWidth = 1; labels = false; interactive = false; showWeights = false }
func asym(x) = m;
draw Function { name = "horizontal"; f = "asym"; xmin = -12; xmax = 12; color = #94a3b8; thickness = 1; active = k != 0 }
new Point { name = "Hole"; pos = (2,1); color = #f97316; dynamic = false; collision = false; text = true("×"); active = k == 0 }
new UI { type = slider; label = "горизонтальный сдвиг h"; variable = h; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "вертикальный сдвиг m"; variable = m; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "коэффициент k"; variable = k; min = -3; max = 3; step = 1; default = 2 }
Function n(v) { if(v < 0) {return "−"+format(-v,0);} return format(v,0); }
Update {
 float key = (h+3)*100+(m+3)*10+k;
 if (key != state) {
  state = key; curve = newGraph(); verticalLine = newGraph(); Hole.pos.x = h; Hole.pos.y = m;
  repeat (121) {
   float u = 0.1+i*0.1; float y1 = m-k/u; float y2 = m+k/u; string l = "l"+format(i,0); string r = "r"+format(i,0);
   addNode(curve,l,[h-u,y1]); addNode(curve,r,[h+u,y2]);
   if (i > 0) { addEdge(curve,"l"+format(i-1,0),l,1,"#3b82f6"); addEdge(curve,"r"+format(i-1,0),r,1,"#3b82f6"); }
  }
  if (k == 0) { info = "k = 0: прямая y = "+n(m)+" с выколотой точкой ("+n(h)+"; "+n(m)+"). x = "+n(h)+" запрещён исходным знаменателем. Вертикальной асимптоты нет."; }
  else {
   addNode(verticalLine,"low",[h,-8]); addNode(verticalLine,"high",[h,8]); addEdge(verticalLine,"low","high",1,"#94a3b8");
   info = "k = "+n(k)+". Асимптоты: x = "+n(h)+" и y = "+n(m)+". При x = "+n(h-1)+" получаем y = "+n(m-k)+", при x = "+n(h+1)+" получаем y = "+n(m+k)+".";
  }
 }
}
]
