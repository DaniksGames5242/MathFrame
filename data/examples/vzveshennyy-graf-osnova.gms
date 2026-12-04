[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Прямая дорога: 9"; action = "mode=0" }
new UI { type = button; label = "Прямая дорога: 4"; action = "mode=1" }
new UI { type = button; label = "Прямая дорога: 5"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = true;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.9,-1],"A"); addNode(g,"B",[0,2.45],"B"); addNode(g,"C",[4.9,-1],"C"); addEdge(g,"A","B",2,"#16a34a"); addEdge(g,"B","C",3,"#16a34a"); addEdge(g,"A","C",9,"#64748b");
info="A → C: 9. A → B → C: 2 + 3 = 5. По суммарному весу: через B короче."; lineA="Веса: минуты в пути"; lineB="через B короче";
}
if(mode == 1){
addNode(g,"A",[-4.9,-1],"A"); addNode(g,"B",[0,2.45],"B"); addNode(g,"C",[4.9,-1],"C"); addEdge(g,"A","B",2,"#64748b"); addEdge(g,"B","C",3,"#64748b"); addEdge(g,"A","C",4,"#16a34a");
info="A → C: 4. A → B → C: 2 + 3 = 5. По суммарному весу: прямой короче."; lineA="Веса: минуты в пути"; lineB="прямой короче";
}
if(mode == 2){
addNode(g,"A",[-4.9,-1],"A"); addNode(g,"B",[0,2.45],"B"); addNode(g,"C",[4.9,-1],"C"); addEdge(g,"A","B",2,"#16a34a"); addEdge(g,"B","C",3,"#16a34a"); addEdge(g,"A","C",5,"#16a34a");
info="A → C: 5. A → B → C: 2 + 3 = 5. По суммарному весу: равны."; lineA="Веса: минуты в пути"; lineB="Разное число рёбер, одинаковое время";
}
  old=mode;
 }
}
]
