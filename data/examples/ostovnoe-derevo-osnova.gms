[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Первое остовное дерево"; action = "mode=0" }
new UI { type = button; label = "Другое остовное дерево"; action = "mode=1" }
new UI { type = button; label = "Четыре неправильных ребра"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addNode(g,"E",[4.9,-1.6],"E"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","D",1,"#64748b"); addEdge(g,"D","E",1,"#16a34a"); addEdge(g,"C","E",1,"#64748b");
info="Выделено рёбер: 4. Все 5 вершин сохранены. Это остовное дерево. Вершина E связана через D."; lineA="Рёбра: AB, BC, BD, DE"; lineB="Зелёный: выбрали, серый: не выбрали";
}
if(mode == 1){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addNode(g,"E",[4.9,-1.6],"E"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",1,"#64748b"); addEdge(g,"C","D",1,"#16a34a"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"C","E",1,"#16a34a");
info="Выделено рёбер: 4. Все 5 вершин сохранены. Это остовное дерево. Вершина E связана через C."; lineA="Рёбра: AB, BC, CD, CE"; lineB="Зелёный: выбрали, серый: не выбрали";
}
if(mode == 2){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addNode(g,"E",[4.9,-1.6],"E"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","D",1,"#16a34a"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"C","E",1,"#64748b");
info="Выделено рёбер: 4. Все 5 вершин сохранены. Это не остовное дерево. E изолирована, а B–C–D образуют цикл."; lineA="Рёбра: AB, BC, BD, CD"; lineB="Зелёный: выбрали, серый: не выбрали";
}
  old=mode;
 }
}
]
