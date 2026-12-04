[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Из A в D"; action = "mode=0" }
new UI { type = button; label = "Из D в A"; action = "mode=1" }
new UI { type = button; label = "Закрыть BC"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b"); addNode(overlay,"A",[-4.9,1.8],""); addNode(overlay,"B",[-0.8,2.1],""); addEdge(overlay,"A","B",1,"#ea580c"); addNode(overlay,"B",[-0.8,2.1],""); addNode(overlay,"C",[2.9,1.3],""); addEdge(overlay,"B","C",1,"#ea580c"); addNode(overlay,"C",[2.9,1.3],""); addNode(overlay,"D",[-1.6,-1.55],""); addEdge(overlay,"C","D",1,"#ea580c");
info="A → B → C → D: длина 3 ребра."; lineA="AB и BA — одна и та же дорога"; lineB="";
}
if(mode == 1){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b"); addNode(overlay,"A",[-4.9,1.8],""); addNode(overlay,"B",[-0.8,2.1],""); addEdge(overlay,"A","B",1,"#16a34a"); addNode(overlay,"B",[-0.8,2.1],""); addNode(overlay,"C",[2.9,1.3],""); addEdge(overlay,"B","C",1,"#16a34a"); addNode(overlay,"C",[2.9,1.3],""); addNode(overlay,"D",[-1.6,-1.55],""); addEdge(overlay,"C","D",1,"#16a34a");
info="D → C → B → A: длина 3 ребра."; lineA="Обратный маршрут использует те же рёбра"; lineB="";
}
if(mode == 2){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"C","D",1,"#64748b");
info="После удаления BC компонентов: 2. Между A и D пути нет ни в какую сторону."; lineA="Остались AB и CD"; lineB="";
}
  old=mode;
 }
}
]
