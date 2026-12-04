[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Раскрыть A"; action = "mode=0" }
new UI { type = button; label = "Зафиксировать C"; action = "mode=1" }
new UI { type = button; label = "Зафиксировать B"; action = "mode=2" }
new UI { type = button; label = "Увеличить BC до 7"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = true;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-5,0],"A:0"); addNode(g,"B",[-1.6,2.1],"B:7"); addNode(g,"C",[-1.6,-1.65],"C:2"); addNode(g,"D",[2.3,0.3],"D:∞"); addEdge(g,"A","B",7,"#16a34a"); addEdge(g,"A","C",2,"#16a34a"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"B","D",2,"#64748b"); addEdge(g,"C","D",8,"#64748b");
info="Зафиксирована A. B = 7, C = 2, D = Infinity. Зафиксированы: A."; lineA="Фиксированы: A"; lineB="Зелёные рёбра задают текущие маршруты.";
}
if(mode == 1){
addNode(g,"A",[-5,0],"A:0"); addNode(g,"B",[-1.6,2.1],"B:3"); addNode(g,"C",[-1.6,-1.65],"C:2"); addNode(g,"D",[2.3,0.3],"D:10"); addEdge(g,"A","B",7,"#64748b"); addEdge(g,"A","C",2,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",2,"#64748b"); addEdge(g,"C","D",8,"#16a34a");
info="Зафиксирована C. B = 3, C = 2, D = 10. Зафиксированы: A, C."; lineA="Фиксированы: A, C"; lineB="Зелёные рёбра задают текущие маршруты.";
}
if(mode == 2){
addNode(g,"A",[-5,0],"A:0"); addNode(g,"B",[-1.6,2.1],"B:3"); addNode(g,"C",[-1.6,-1.65],"C:2"); addNode(g,"D",[2.3,0.3],"D:5"); addEdge(g,"A","B",7,"#64748b"); addEdge(g,"A","C",2,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",2,"#16a34a"); addEdge(g,"C","D",8,"#64748b");
info="Зафиксирована B. B = 3, C = 2, D = 5. Зафиксированы: A, C, B."; lineA="Фиксированы: A, C, B"; lineB="Зелёные рёбра задают текущие маршруты.";
}
if(mode == 3){
addNode(g,"A",[-5,0],"A:0"); addNode(g,"B",[-1.6,2.1],"B:7"); addNode(g,"C",[-1.6,-1.65],"C:2"); addNode(g,"D",[2.3,0.3],"D:9"); addEdge(g,"A","B",7,"#16a34a"); addEdge(g,"A","C",2,"#16a34a"); addEdge(g,"B","C",7,"#64748b"); addEdge(g,"B","D",2,"#16a34a"); addEdge(g,"C","D",8,"#64748b");
info="Зафиксирована D. B = 7, C = 2, D = 9. Зафиксированы: A, C, B, D."; lineA="Фиксированы: A, C, B, D"; lineB="Зелёные рёбра задают текущие маршруты.";
}
  old=mode;
 }
}
]
