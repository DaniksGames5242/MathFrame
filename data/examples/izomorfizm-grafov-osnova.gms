[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Обычный цикл"; action = "mode=0" }
new UI { type = button; label = "Переименовать вершины"; action = "mode=1" }
new UI { type = button; label = "Сделать два треугольника"; action = "mode=2" }
new UI { type = button; label = "Другая перестановка"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-3.5,2],"A"); addNode(g,"B",[0,2.7],"B"); addNode(g,"C",[3.5,2],"C"); addNode(g,"D",[3.5,-1.7],"D"); addNode(g,"E",[0,-2.4],"E"); addNode(g,"F",[-3.5,-1.7],"F"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"C","D",1,"#16a34a"); addEdge(g,"D","E",1,"#16a34a"); addEdge(g,"E","F",1,"#16a34a"); addEdge(g,"F","A",1,"#16a34a");
info="Источник: C₆. Целевой граф изоморфен. Степени: 2, 2, 2, 2, 2, 2. Компонент: 1. Биекция: A→A, B→B, C→C, D→D, E→E, F→F."; lineA="A→A, B→B, C→C, D→D, E→E, F→F"; lineB="Биекция сохраняет рёбра и нерёбра.";
}
if(mode == 1){
addNode(g,"A",[-3.5,2],"A"); addNode(g,"B",[0,2.7],"B"); addNode(g,"C",[3.5,2],"C"); addNode(g,"D",[3.5,-1.7],"D"); addNode(g,"E",[0,-2.4],"E"); addNode(g,"F",[-3.5,-1.7],"F"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"D","F",1,"#16a34a"); addEdge(g,"F","C",1,"#16a34a"); addEdge(g,"C","E",1,"#16a34a"); addEdge(g,"E","A",1,"#16a34a");
info="Источник: C₆. Целевой граф изоморфен. Степени: 2, 2, 2, 2, 2, 2. Компонент: 1. Биекция: A→A, B→B, C→D, D→F, E→C, F→E."; lineA="A→A, B→B, C→D, D→F, E→C, F→E"; lineB="Биекция сохраняет рёбра и нерёбра.";
}
if(mode == 2){
addNode(g,"A",[-3.7,2],"A"); addNode(g,"B",[-5.3,-1.7],"B"); addNode(g,"C",[-2.1,-1.7],"C"); addNode(g,"D",[3.7,2],"D"); addNode(g,"E",[2.1,-1.7],"E"); addNode(g,"F",[5.3,-1.7],"F"); addEdge(g,"A","B",1,"#be123c"); addEdge(g,"B","C",1,"#be123c"); addEdge(g,"C","A",1,"#be123c"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"E","F",1,"#64748b"); addEdge(g,"F","D",1,"#64748b");
info="Источник: C₆. Целевой граф не изоморфен. Степени: 2, 2, 2, 2, 2, 2. Компонент: 2."; lineA="Степени совпали; число компонент — нет."; lineB="C₆ связен, а этот граф нет.";
}
if(mode == 3){
addNode(g,"A",[-3.5,2],"A"); addNode(g,"B",[0,2.7],"B"); addNode(g,"C",[3.5,2],"C"); addNode(g,"D",[3.5,-1.7],"D"); addNode(g,"E",[0,-2.4],"E"); addNode(g,"F",[-3.5,-1.7],"F"); addEdge(g,"A","C",1,"#16a34a"); addEdge(g,"C","F",1,"#16a34a"); addEdge(g,"F","D",1,"#16a34a"); addEdge(g,"D","E",1,"#16a34a"); addEdge(g,"E","B",1,"#16a34a"); addEdge(g,"B","A",1,"#16a34a");
info="Источник: C₆. Целевой граф изоморфен. Степени: 2, 2, 2, 2, 2, 2. Компонент: 1. Биекция: A→A, B→B, C→E, D→D, E→F, F→C."; lineA="A→A, B→B, C→E, D→D, E→F, F→C"; lineB="Биекция сохраняет рёбра и нерёбра.";
}
  old=mode;
 }
}
]
