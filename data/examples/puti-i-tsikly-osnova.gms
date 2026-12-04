[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Простой путь"; action = "mode=0" }
new UI { type = button; label = "Простой цикл"; action = "mode=1" }
new UI { type = button; label = "Маршрут с повтором"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.4,1.8],"A"); addNode(g,"B",[3.8,1.8],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.4,-1.7],"D"); addEdge(g,"A","B",1,"#ea580c"); addEdge(g,"B","C",1,"#ea580c"); addEdge(g,"C","D",1,"#ea580c"); addEdge(g,"D","A",1,"#64748b"); addEdge(g,"B","D",1,"#64748b");
info="A → B → C → D. Длина: 3. Простой путь."; lineA="A → B → C → D"; lineB="Простой путь.";
}
if(mode == 1){
addNode(g,"A",[-4.4,1.8],"A"); addNode(g,"B",[3.8,1.8],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.4,-1.7],"D"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b"); addEdge(g,"D","A",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a");
info="A → B → D → A. Длина: 3. Простой цикл."; lineA="A → B → D → A"; lineB="Простой цикл.";
}
if(mode == 2){
addNode(g,"A",[-4.4,1.8],"A"); addNode(g,"B",[3.8,1.8],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.4,-1.7],"D"); addEdge(g,"A","B",1,"#be123c"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b"); addEdge(g,"D","A",1,"#be123c"); addEdge(g,"B","D",1,"#64748b");
info="A → B → A → D. Длина: 3. Маршрут с повтором ребра."; lineA="A → B → A → D"; lineB="Маршрут с повтором ребра.";
}
  old=mode;
 }
}
]
