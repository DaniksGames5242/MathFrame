[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Все веса рёбер"; action = "mode=0" }
new UI { type = button; label = "Выбрать минимальный остов"; action = "mode=1" }
new UI { type = button; label = "Снизить вес AD до 1"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = true;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.4,1.8],"A"); addNode(g,"B",[3.8,1.8],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.4,-1.7],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"A","D",5,"#64748b"); addEdge(g,"B","C",2,"#64748b"); addEdge(g,"B","D",4,"#64748b"); addEdge(g,"C","D",3,"#64748b");
info="Есть пять рёбер. Вес остова A–B–C–D: 1 + 2 + 3 = 6. Показаны все веса."; lineA="Все веса показаны на рёбрах"; lineB="Кнопка покажет остов минимального веса";
}
if(mode == 1){
addNode(g,"A",[-4.4,1.8],"A"); addNode(g,"B",[3.8,1.8],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.4,-1.7],"D"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","D",5,"#64748b"); addEdge(g,"B","C",2,"#16a34a"); addEdge(g,"B","D",4,"#64748b"); addEdge(g,"C","D",3,"#16a34a");
info="Вес AD: 5. Выбраны AB, BC, CD. Суммарный вес: 6. Пропущены рёбра цикла: BD, AD."; lineA="Остов: AB, BC, CD; вес 6"; lineB="Серое ребро не вошло в остов";
}
if(mode == 2){
addNode(g,"A",[-4.4,1.8],"A"); addNode(g,"B",[3.8,1.8],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.4,-1.7],"D"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","D",1,"#16a34a"); addEdge(g,"B","C",2,"#16a34a"); addEdge(g,"B","D",4,"#64748b"); addEdge(g,"C","D",3,"#64748b");
info="Вес AD: 1. Выбраны AB, AD, BC. Суммарный вес: 4. Пропущены рёбра цикла: CD, BD."; lineA="Остов: AB, AD, BC; вес 4"; lineB="Серое ребро не вошло в остов";
}
  old=mode;
 }
}
]
