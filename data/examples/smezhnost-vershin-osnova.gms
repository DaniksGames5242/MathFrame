[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Соседи B"; action = "mode=0" }
new UI { type = button; label = "Соседи A"; action = "mode=1" }
new UI { type = button; label = "Соседи E"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addNode(g,"E",[4.9,-1.6],"E"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"B","D",1,"#64748b"); addNode(overlay,"A",[-4.9,1.8],""); addNode(overlay,"B",[-0.8,2.1],""); addEdge(overlay,"A","B",1,"#ea580c"); addNode(overlay,"B",[-0.8,2.1],""); addNode(overlay,"C",[2.9,1.3],""); addEdge(overlay,"B","C",1,"#ea580c"); addNode(overlay,"B",[-0.8,2.1],""); addNode(overlay,"D",[-1.6,-1.55],""); addEdge(overlay,"B","D",1,"#ea580c");
info="Соседи B: A, C, D. Число соседей: 3."; lineA="B соединена с A, C и D"; lineB="Без промежуточных вершин";
}
if(mode == 1){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addNode(g,"E",[4.9,-1.6],"E"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"B","D",1,"#64748b"); addNode(overlay,"A",[-4.9,1.8],""); addNode(overlay,"B",[-0.8,2.1],""); addEdge(overlay,"A","B",1,"#16a34a");
info="Соседи A: B. Число соседей: 1. C достижима, но не смежна."; lineA="От A есть прямое ребро только к B"; lineB="A → B → C: путь из двух рёбер";
}
if(mode == 2){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addNode(g,"E",[4.9,-1.6],"E"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"B","D",1,"#64748b");
info="Соседи E: нет. Число соседей: 0. E изолирована."; lineA="У E нет соседей"; lineB="";
}
  old=mode;
 }
}
]
