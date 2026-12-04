[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Все вершины одним цветом"; action = "mode=0" }
new UI { type = button; label = "Два цвета"; action = "mode=1" }
new UI { type = button; label = "Три цвета"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.3,1.9],"A1"); addNode(g,"B",[3.8,1.9],"B1"); addNode(g,"C",[3.8,-1.7],"C1"); addNode(g,"D",[-4.3,-1.7],"D1"); addEdge(g,"A","B",1,"#be123c"); addEdge(g,"B","C",1,"#be123c"); addEdge(g,"C","D",1,"#be123c"); addEdge(g,"D","A",1,"#be123c"); addEdge(g,"A","C",1,"#be123c"); addNode(overlay,"m00",[-4.68,2.4299999999999997],""); addNode(overlay,"m01",[-3.92,2.4299999999999997],""); addEdge(overlay,"m00","m01",1,"#2563eb"); addNode(overlay,"m10",[3.42,2.4299999999999997],""); addNode(overlay,"m11",[4.18,2.4299999999999997],""); addEdge(overlay,"m10","m11",1,"#2563eb"); addNode(overlay,"m20",[3.42,-1.17],""); addNode(overlay,"m21",[4.18,-1.17],""); addEdge(overlay,"m20","m21",1,"#2563eb"); addNode(overlay,"m30",[-4.68,-1.17],""); addNode(overlay,"m31",[-3.92,-1.17],""); addEdge(overlay,"m30","m31",1,"#2563eb");
info="Раскраска неправильная. Конфликтные рёбра: AB, BC, CD, DA, AC."; lineA="Цвета A,B,C,D: 1, 1, 1, 1"; lineB="Бордовый: конфликт";
}
if(mode == 1){
addNode(g,"A",[-4.3,1.9],"A1"); addNode(g,"B",[3.8,1.9],"B2"); addNode(g,"C",[3.8,-1.7],"C1"); addNode(g,"D",[-4.3,-1.7],"D2"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b"); addEdge(g,"D","A",1,"#64748b"); addEdge(g,"A","C",1,"#be123c"); addNode(overlay,"m00",[-4.68,2.4299999999999997],""); addNode(overlay,"m01",[-3.92,2.4299999999999997],""); addEdge(overlay,"m00","m01",1,"#2563eb"); addNode(overlay,"m10",[3.42,2.4299999999999997],""); addNode(overlay,"m11",[4.18,2.4299999999999997],""); addEdge(overlay,"m10","m11",1,"#16a34a"); addNode(overlay,"m20",[3.42,-1.17],""); addNode(overlay,"m21",[4.18,-1.17],""); addEdge(overlay,"m20","m21",1,"#2563eb"); addNode(overlay,"m30",[-4.68,-1.17],""); addNode(overlay,"m31",[-3.92,-1.17],""); addEdge(overlay,"m30","m31",1,"#16a34a");
info="Раскраска неправильная. Конфликтные рёбра: AC."; lineA="Цвета A,B,C,D: 1, 2, 1, 2"; lineB="Бордовый: конфликт";
}
if(mode == 2){
addNode(g,"A",[-4.3,1.9],"A1"); addNode(g,"B",[3.8,1.9],"B2"); addNode(g,"C",[3.8,-1.7],"C3"); addNode(g,"D",[-4.3,-1.7],"D2"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b"); addEdge(g,"D","A",1,"#64748b"); addEdge(g,"A","C",1,"#64748b"); addNode(overlay,"m00",[-4.68,2.4299999999999997],""); addNode(overlay,"m01",[-3.92,2.4299999999999997],""); addEdge(overlay,"m00","m01",1,"#2563eb"); addNode(overlay,"m10",[3.42,2.4299999999999997],""); addNode(overlay,"m11",[4.18,2.4299999999999997],""); addEdge(overlay,"m10","m11",1,"#16a34a"); addNode(overlay,"m20",[3.42,-1.17],""); addNode(overlay,"m21",[4.18,-1.17],""); addEdge(overlay,"m20","m21",1,"#ea580c"); addNode(overlay,"m30",[-4.68,-1.17],""); addNode(overlay,"m31",[-3.92,-1.17],""); addEdge(overlay,"m30","m31",1,"#16a34a");
info="Раскраска правильная. Использовано цветов: 3. Треугольник требует не меньше 3."; lineA="Цвета A,B,C,D: 1, 2, 3, 2"; lineB="Соседи имеют разные цвета";
}
  old=mode;
 }
}
]
