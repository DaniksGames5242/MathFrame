[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Квадрат без диагонали"; action = "mode=0" }
new UI { type = button; label = "Добавить диагональ AC"; action = "mode=1" }
new UI { type = button; label = "Два отдельных треугольника"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"C","D",1,"#16a34a"); addEdge(g,"D","A",1,"#16a34a");
info="Вершин 4, рёбер 4, граней 2. V−E+F = 2. Компонент 1."; lineA="Ограниченных областей: 1"; lineB="Внешняя грань одна и тоже учитывается.";
}
if(mode == 1){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"C","D",1,"#16a34a"); addEdge(g,"D","A",1,"#16a34a"); addEdge(g,"A","C",1,"#16a34a");
info="Вершин 4, рёбер 5, граней 3. V−E+F = 2. Компонент 1."; lineA="Ограниченных областей: 2"; lineB="Внешняя грань одна и тоже учитывается.";
}
if(mode == 2){
addNode(g,"A",[-3.7,2],"A"); addNode(g,"B",[-5.3,-1.7],"B"); addNode(g,"C",[-2.1,-1.7],"C"); addNode(g,"D",[3.7,2],"D"); addNode(g,"E",[2.1,-1.7],"E"); addNode(g,"F",[5.3,-1.7],"F"); addEdge(g,"A","B",1,"#ea580c"); addEdge(g,"B","C",1,"#ea580c"); addEdge(g,"A","C",1,"#ea580c"); addEdge(g,"D","E",1,"#ea580c"); addEdge(g,"E","F",1,"#ea580c"); addEdge(g,"D","F",1,"#ea580c");
info="Вершин 6, рёбер 6, граней 3. V−E+F = 3. Компонент 2."; lineA="Ограниченных областей: 2"; lineB="Внешняя грань одна и тоже учитывается.";
}
  old=mode;
 }
}
]
