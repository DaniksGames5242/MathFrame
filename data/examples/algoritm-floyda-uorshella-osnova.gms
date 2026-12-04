[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Только прямые рёбра"; action = "mode=0" }
new UI { type = button; label = "Разрешить проход через B"; action = "mode=1" }
new UI { type = button; label = "Разрешить B и C"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = true;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",2,"#64748b"); addEdge(g,"B","C",3,"#64748b"); addEdge(g,"C","D",4,"#64748b"); addEdge(g,"A","D",15,"#16a34a");
info="Промежуточные вершины: нет. d(A,C) = ∞. d(A,D) = 15."; lineA="d(A,C) = ∞; d(A,D) = 15"; lineB="Только прямые рёбра";
}
if(mode == 1){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",2,"#16a34a"); addEdge(g,"B","C",3,"#16a34a"); addEdge(g,"C","D",4,"#64748b"); addEdge(g,"A","D",15,"#64748b");
info="Промежуточные вершины: B. d(A,C) = 5. d(A,D) = 15."; lineA="d(A,C) = 5; d(A,D) = 15"; lineB="Маршрут A → B → C";
}
if(mode == 2){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",2,"#16a34a"); addEdge(g,"B","C",3,"#16a34a"); addEdge(g,"C","D",4,"#16a34a"); addEdge(g,"A","D",15,"#64748b");
info="Промежуточные вершины: B, C. d(A,C) = 5. d(A,D) = 9."; lineA="d(A,C) = 5; d(A,D) = 9"; lineB="Маршрут A → B → C → D";
}
  old=mode;
 }
}
]
