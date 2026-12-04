[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Квадрат"; action = "mode=0" }
new UI { type = button; label = "Открытая цепочка"; action = "mode=1" }
new UI { type = button; label = "Два треугольника с общей вершиной"; action = "mode=2" }
new UI { type = button; label = "Домик с крышей"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"C","D",1,"#16a34a"); addEdge(g,"D","A",1,"#16a34a");
info="Гамильтонов цикл: есть. A–B–C–D–A."; lineA="A–B–C–D–A"; lineB="Каждая вершина ровно один раз.";
}
if(mode == 1){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",1,"#be123c"); addEdge(g,"B","C",1,"#be123c"); addEdge(g,"C","D",1,"#be123c");
info="Гамильтонов цикл: нет. Есть вершина степени 1."; lineA="Есть вершина степени 1."; lineB="Выделено препятствие.";
}
if(mode == 2){
addNode(g,"A",[0,0.3],"A"); addNode(g,"B",[-4.1,2],"B"); addNode(g,"C",[-4.1,-1.7],"C"); addNode(g,"D",[4.1,2],"D"); addNode(g,"E",[4.1,-1.7],"E"); addEdge(g,"A","B",1,"#be123c"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","A",1,"#be123c"); addEdge(g,"A","D",1,"#be123c"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"E","A",1,"#be123c");
info="Гамильтонов цикл: нет. Удаление A разъединяет граф."; lineA="Удаление A разъединяет граф."; lineB="Выделено препятствие.";
}
if(mode == 3){
addNode(g,"A",[-3,0],"A"); addNode(g,"B",[3,0],"B"); addNode(g,"C",[3,-2],"C"); addNode(g,"D",[-3,-2],"D"); addNode(g,"E",[0,2.4],"E"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"C","D",1,"#16a34a"); addEdge(g,"D","A",1,"#16a34a"); addEdge(g,"A","E",1,"#16a34a"); addEdge(g,"B","E",1,"#16a34a");
info="Гамильтонов цикл: есть. A–D–C–B–E–A."; lineA="A–D–C–B–E–A"; lineB="Каждая вершина ровно один раз.";
}
  old=mode;
 }
}
]
