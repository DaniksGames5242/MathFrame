[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Один лист B"; action = "mode=0" }
new UI { type = button; label = "Только центр A"; action = "mode=1" }
new UI { type = button; label = "Выбрать три листа"; action = "mode=2" }
new UI { type = button; label = "Добавить ребро BC"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[0,0.3],"A"); addNode(g,"B",[-4.1,2],"[B]"); addNode(g,"C",[4.1,2],"C"); addNode(g,"D",[0,-2.1],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"A","C",1,"#64748b"); addEdge(g,"A","D",1,"#64748b");
info="Набор B: независимо, не максимально. α = 3. Можно расширить до B, C."; lineA="α(G) = 3"; lineB="Скобки выделяют выбранные вершины.";
}
if(mode == 1){
addNode(g,"A",[0,0.3],"[A]"); addNode(g,"B",[-4.1,2],"B"); addNode(g,"C",[4.1,2],"C"); addNode(g,"D",[0,-2.1],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"A","C",1,"#64748b"); addEdge(g,"A","D",1,"#64748b");
info="Набор A: максимально по включению. α = 3. Размер набора: 1."; lineA="α(G) = 3"; lineB="Скобки выделяют выбранные вершины.";
}
if(mode == 2){
addNode(g,"A",[0,0.3],"A"); addNode(g,"B",[-4.1,2],"[B]"); addNode(g,"C",[4.1,2],"[C]"); addNode(g,"D",[0,-2.1],"[D]"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"A","C",1,"#64748b"); addEdge(g,"A","D",1,"#64748b");
info="Набор B, C, D: максимально по включению. α = 3. Размер набора: 3."; lineA="α(G) = 3"; lineB="Скобки выделяют выбранные вершины.";
}
if(mode == 3){
addNode(g,"A",[0,0.3],"A"); addNode(g,"B",[-4.1,2],"[B]"); addNode(g,"C",[4.1,2],"[C]"); addNode(g,"D",[0,-2.1],"[D]"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"A","C",1,"#64748b"); addEdge(g,"A","D",1,"#64748b"); addEdge(g,"B","C",1,"#be123c");
info="Набор B, C, D: не независимо. α = 2. Внутренние рёбра: BC."; lineA="α(G) = 2"; lineB="Скобки выделяют выбранные вершины.";
}
  old=mode;
 }
}
]
