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

draw Graph { name = "span"; graph = "spanG"; nodeColor = #22c55e; nodeRadius = 2; edgeWidth = 3; interactive = false; labels = false; showWeights = false }

draw Text { name = "detLabel"; pos = (-3, 5); text = heading; size = 1.15; color = #f97316 }
string heading="";
Update { 
firstVector=newGraph(); secondVector=newGraph();
arrow(firstVector,p,0); arrow(secondVector,q,h);
float det=p*h; float rk=2; if(det==0){rk=1;} if(p==0 && q==0 && h==0){rk=0;}
 
spanG=newGraph();
if(rk==0){addNode(spanG,"origin",[0,0]);}
if(rk==1){
 float xx=q; float yy=h;
 if(p!=0){xx=p; yy=0;}
 float scale=5/max(abs(xx),abs(yy));
 addNode(spanG,"lower",[-scale*xx,-scale*yy]);addNode(spanG,"upper",[scale*xx,scale*yy]);addEdge(spanG,"lower","upper",1,"#22c55e");
}
if(rk==2){
 repeat(11){float v=i-5; string tag=format(i,0);addNode(spanG,"l"+tag,[-6,v]);addNode(spanG,"r"+tag,[6,v]);addEdge(spanG,"l"+tag,"r"+tag,1,"#22c55e88");}
}

 heading="det = "+ns(det,0)+"; ранг = "+ns(rk,0);
 if(rk==2){info=heading+". Два независимых столбца, образ — вся плоскость.";}
 if(rk==1){info=heading+". Независимое направление одно: образ — прямая.";}
 if(rk==0){info=heading+". Оба столбца нулевые, образ {0}.";}
}
]