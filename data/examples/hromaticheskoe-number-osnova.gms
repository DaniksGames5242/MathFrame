[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Квадрат C₄"; action = "mode=0" }
new UI { type = button; label = "Пятиугольник C₅"; action = "mode=1" }
new UI { type = button; label = "Добавить диагональ AC"; action = "mode=2" }
new UI { type = button; label = "Цепочка из четырёх"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.3,1.9],"A:1"); addNode(g,"B",[3.8,1.9],"B:2"); addNode(g,"C",[3.8,-1.7],"C:1"); addNode(g,"D",[-4.3,-1.7],"D:2"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b"); addEdge(g,"D","A",1,"#64748b");
info="Минимум цветов χ = 2; наибольшая клика ω = 2 (A–B). Раскраска: A:1, B:2, C:1, D:2. Рёбер: 4."; lineA="χ = 2; ω = 2"; lineB="Подпись вершины: её цвет по номеру.";
}
if(mode == 1){
addNode(g,"A",[0,2.8],"A:1"); addNode(g,"B",[3.9,0.9],"B:2"); addNode(g,"C",[2.55,-2.05],"C:1"); addNode(g,"D",[-2.55,-2.05],"D:2"); addNode(g,"E",[-3.9,0.9],"E:3"); addEdge(g,"A","B",1,"#be123c"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"E","A",1,"#64748b");
info="Минимум цветов χ = 3; наибольшая клика ω = 2 (A–B). Раскраска: A:1, B:2, C:1, D:2, E:3. Рёбер: 5."; lineA="χ = 3; ω = 2"; lineB="Подпись вершины: её цвет по номеру.";
}
if(mode == 2){
addNode(g,"A",[0,2.8],"A:1"); addNode(g,"B",[3.9,0.9],"B:2"); addNode(g,"C",[2.55,-2.05],"C:3"); addNode(g,"D",[-2.55,-2.05],"D:1"); addNode(g,"E",[-3.9,0.9],"E:2"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"C","D",1,"#64748b"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"E","A",1,"#64748b"); addEdge(g,"A","C",1,"#16a34a");
info="Минимум цветов χ = 3; наибольшая клика ω = 3 (A–B–C). Раскраска: A:1, B:2, C:3, D:1, E:2. Рёбер: 6."; lineA="χ = 3; ω = 3"; lineB="Подпись вершины: её цвет по номеру.";
}
if(mode == 3){
addNode(g,"A",[-4.3,1.9],"A:1"); addNode(g,"B",[3.8,1.9],"B:2"); addNode(g,"C",[3.8,-1.7],"C:1"); addNode(g,"D",[-4.3,-1.7],"D:2"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b");
info="Минимум цветов χ = 2; наибольшая клика ω = 2 (A–B). Раскраска: A:1, B:2, C:1, D:2. Рёбер: 3."; lineA="χ = 2; ω = 2"; lineB="Подпись вершины: её цвет по номеру.";
}
  old=mode;
 }
}
]
