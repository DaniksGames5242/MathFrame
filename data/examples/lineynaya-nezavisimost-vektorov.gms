[
description = "{info}"
field width = 17; field height = 13; camera type = fixed; drag smoothing = 0;
string info = "";
Function ns(v,d) { if(v < -0.0000001) {return "−"+format(-v,d);} return format(abs(v),d); }
Function xy(x,y) {return "("+ns(x,2)+"; "+ns(y,2)+")";}

show axes = true; show grid = true;
float p = 1; float q = 2; float h = 2; float tx = 3; float ty = 2;
new UI { type = slider; label = "первая координата u"; variable = p; min = -2; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "первая координата v"; variable = q; min = -2; max = 2; step = 1; default = 2 }
new UI { type = slider; label = "вторая координата v"; variable = h; min = -2; max = 2; step = 1; default = 2 }

draw Graph { name = "first"; graph = "firstVector"; nodeColor = #3b82f6; nodeRadius = 5; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
draw Graph { name = "second"; graph = "secondVector"; nodeColor = #f97316; nodeRadius = 5; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Function arrow(g,x,y) {addNode(g,"origin",[0,0]);addNode(g,"tip",[x,y]);if(x*x+y*y>0){addEdge(g,"origin","tip");}}

Update { 
firstVector=newGraph(); secondVector=newGraph();
arrow(firstVector,p,0); arrow(secondVector,q,h);
float det=p*h; float rk=2; if(det==0){rk=1;} if(p==0 && q==0 && h==0){rk=0;}

 if(det!=0){info="det = "+ns(det,0)+". Векторы независимы: только α=β=0.";}
 else {
  if(p==0){info="det = 0. u = 0: соотношение 1·u + 0·v = 0 нетривиально.";}
  else{info="det = 0. Зависимость: ("+ns(-q,0)+")·u + ("+ns(p,0)+")·v = 0; коэффициенты не оба нулевые.";}
 }
}
]