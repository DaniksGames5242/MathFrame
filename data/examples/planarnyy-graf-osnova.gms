[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "K₄: вершины на квадрате"; action = "mode=0" }
new UI { type = button; label = "K₄: перенести D внутрь"; action = "mode=1" }
new UI { type = button; label = "K₃,₃: двухдольный граф"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.3,1.9],"A"); addNode(g,"B",[3.8,1.9],"B"); addNode(g,"C",[3.8,-1.7],"C"); addNode(g,"D",[-4.3,-1.7],"D"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"A","C",1,"#be123c"); addEdge(g,"A","D",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"B","D",1,"#be123c"); addEdge(g,"C","D",1,"#64748b");
info="На рисунке пересекающихся пар рёбер: 1. K₄ планарен: пересечение не доказывает непланарность."; lineA="Это один и тот же K₄."; lineB="Рисунок можно менять, сохраняя рёбра.";
}
if(mode == 1){
addNode(g,"A",[-4.2,-2.05],"A"); addNode(g,"B",[4.2,-2.05],"B"); addNode(g,"C",[0,2.7],"C"); addNode(g,"D",[0,-0.55],"D"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",1,"#16a34a"); addEdge(g,"A","D",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","D",1,"#16a34a");
info="На рисунке пересекающихся пар рёбер: 0. K₄ планарен: найдена укладка без пересечений."; lineA="Это один и тот же K₄."; lineB="Рисунок можно менять, сохраняя рёбра.";
}
if(mode == 2){
addNode(g,"A",[-3.5,2.6],"A"); addNode(g,"B",[-3.5,0.1],"B"); addNode(g,"C",[-3.5,-2.3],"C"); addNode(g,"X",[3.5,2.6],"X"); addNode(g,"Y",[3.5,0.1],"Y"); addNode(g,"Z",[3.5,-2.3],"Z"); addEdge(g,"A","X",1,"#64748b"); addEdge(g,"A","Y",1,"#be123c"); addEdge(g,"A","Z",1,"#be123c"); addEdge(g,"B","X",1,"#be123c"); addEdge(g,"B","Y",1,"#be123c"); addEdge(g,"B","Z",1,"#be123c"); addEdge(g,"C","X",1,"#be123c"); addEdge(g,"C","Y",1,"#be123c"); addEdge(g,"C","Z",1,"#64748b");
info="На рисунке пересекающихся пар рёбер: 9. K₃,₃ непланарен: 9 > 8."; lineA="Двудольная оценка: E ≤ 2V−4."; lineB="У планарного K₃,₃ были бы грани длины ≥ 4.";
}
  old=mode;
 }
}
]
