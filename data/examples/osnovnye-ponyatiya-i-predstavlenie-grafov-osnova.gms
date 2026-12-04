[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Три вершины"; action = "mode=0" }
new UI { type = button; label = "Добавить остановку D"; action = "mode=1" }
new UI { type = button; label = "Соединить C и D"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b");
info="Вершин: 3. Рёбер: 2. Изолированных вершин: 0."; lineA="Два ребра: AB и BC"; lineB="";
}
if(mode == 1){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b");
info="Вершин: 4. Рёбер: 2. Изолированных вершин: 1. D пока без рёбер."; lineA="D: отдельная вершина"; lineB="";
}
if(mode == 2){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#16a34a");
info="Вершин: 4. Рёбер: 3. Изолированных вершин: 0. Добавлено CD."; lineA="AB, BC, CD"; lineB="";
}
  old=mode;
 }
}
]
