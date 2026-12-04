[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Исходные рёбра AB и CD"; action = "mode=0" }
new UI { type = button; label = "Дополнение для двух рёбер"; action = "mode=1" }
new UI { type = button; label = "Дополнение пути A—B—C—D"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"C","D",1,"#64748b");
info="Исходный граф: 2 ребра. Дополнение: 4 ребра. Сумма: 6. Показан исходный граф."; lineA="Исходные рёбра: AB, CD"; lineB="4 вершины дают 6 пар";
}
if(mode == 1){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addEdge(g,"A","C",1,"#16a34a"); addEdge(g,"A","D",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a");
info="Исходный граф: 2 ребра. Дополнение: 4 ребра. Сумма: 6. Рёбра дополнения: AC, AD, BC, BD."; lineA="Дополнение: AC, AD, BC, BD"; lineB="AB и CD отсутствуют в дополнении";
}
if(mode == 2){
addNode(g,"A",[-4.9,1.8],"A"); addNode(g,"B",[-0.8,2.1],"B"); addNode(g,"C",[2.9,1.3],"C"); addNode(g,"D",[-1.6,-1.55],"D"); addEdge(g,"A","C",1,"#16a34a"); addEdge(g,"A","D",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a");
info="Исходный граф: 3 ребра. Дополнение: 3 ребра. Сумма: 6. Рёбра дополнения: AC, AD, BD."; lineA="Дополнение: AC, AD, BD"; lineB="Пара появляется ровно в одном из двух графов";
}
  old=mode;
 }
}
]
