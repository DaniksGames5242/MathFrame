[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Ближайший сосед"; action = "mode=0" }
new UI { type = button; label = "Сравнить другой маршрут"; action = "mode=1" }
new UI { type = button; label = "Точный перебор"; action = "mode=2" }
new UI { type = button; label = "Удешевить CD до 1"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = true;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",1,"#be123c"); addEdge(g,"A","C",2,"#64748b"); addEdge(g,"A","D",2,"#be123c"); addEdge(g,"B","C",1,"#be123c"); addEdge(g,"B","D",2,"#64748b"); addEdge(g,"C","D",10,"#be123c");
info="Маршрут A–B–C–D–A: длина 14. Минимум 7. Маршрут не оптимален."; lineA="Длина 14; минимум 7"; lineB="Нужно вернуться в начальную вершину.";
}
if(mode == 1){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"A","C",2,"#16a34a"); addEdge(g,"A","D",2,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",2,"#16a34a"); addEdge(g,"C","D",10,"#64748b");
info="Маршрут A–C–B–D–A: длина 7. Минимум 7. Маршрут оптимален."; lineA="Длина 7; минимум 7"; lineB="Нужно вернуться в начальную вершину.";
}
if(mode == 2){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"A","C",2,"#16a34a"); addEdge(g,"A","D",2,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",2,"#16a34a"); addEdge(g,"C","D",10,"#64748b");
info="Маршрут A–C–B–D–A: длина 7. Минимум 7. Маршрут оптимален."; lineA="Длина 7; минимум 7"; lineB="Нужно вернуться в начальную вершину.";
}
if(mode == 3){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",2,"#64748b"); addEdge(g,"A","D",2,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",2,"#64748b"); addEdge(g,"C","D",1,"#16a34a");
info="Маршрут A–B–C–D–A: длина 5. Минимум 5. Маршрут оптимален."; lineA="Длина 5; минимум 5"; lineB="Нужно вернуться в начальную вершину.";
}
  old=mode;
 }
}
]
