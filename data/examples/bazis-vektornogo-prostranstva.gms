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

new UI { type = slider; label = "первая координата цели"; variable = tx; min = -4; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "вторая координата цели"; variable = ty; min = -4; max = 4; step = 1; default = 2 }
draw Graph { name = "target"; graph = "targetG"; nodeColor = #22c55e; nodeRadius = 7; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
Update {
 
firstVector=newGraph(); secondVector=newGraph();
arrow(firstVector,p,0); arrow(secondVector,q,h);
float det=p*h; float rk=2; if(det==0){rk=1;} if(p==0 && q==0 && h==0){rk=0;}
 targetG=newGraph();arrow(targetG,tx,ty);
 if(det!=0){float beta=ty/h;float alpha=(tx-q*beta)/p;info="Базис плоскости. Единственные координаты цели "+xy(tx,ty)+": α = "+ns(alpha,2)+", β = "+ns(beta,2)+".";}
 else {
  float cross=q*ty-h*tx;
  float fits=0;
  if(rk==0 && tx==0 && ty==0){fits=1;}
  if(rk==1 && p!=0 && ty==0){fits=1;}
  if(rk==1 && p==0 && cross==0){fits=1;}
  if(fits==1){info="Не базис плоскости: цель "+xy(tx,ty)+" достижима, но разложений бесконечно много.";}
  else{info="Не базис плоскости: цель "+xy(tx,ty)+" вне оболочки; разложения нет.";}
 }
}
]