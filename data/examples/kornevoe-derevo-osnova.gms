[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Корень B"; action = "mode=0" }
new UI { type = button; label = "Корень A"; action = "mode=1" }
new UI { type = button; label = "Корень E"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-3.2,1.1800000000000002],"A"); addNode(g,"B",[0,2.45],"B"); addNode(g,"C",[0,1.1800000000000002],"C"); addNode(g,"D",[3.2,1.1800000000000002],"D"); addNode(g,"E",[0,-0.08999999999999986],"E"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"D","E",1,"#ea580c");
info="Корень: B. Родитель D: B. Глубина D: 1. Уровни: B | A,C,D | E."; lineA="Корень B. Уровни: B | A,C,D | E"; lineB="Вершин 5, рёбер 4 при любом выборе";
}
if(mode == 1){
addNode(g,"A",[0,2.45],"A"); addNode(g,"B",[0,1.1800000000000002],"B"); addNode(g,"C",[-1.6,-0.08999999999999986],"C"); addNode(g,"D",[1.6,-0.08999999999999986],"D"); addNode(g,"E",[0,-1.3599999999999999],"E"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"B","C",1,"#ea580c"); addEdge(g,"B","D",1,"#ea580c"); addEdge(g,"D","E",1,"#be123c");
info="Корень: A. Родитель D: B. Глубина D: 2. Уровни: A | B | C,D | E."; lineA="Корень A. Уровни: A | B | C,D | E"; lineB="Вершин 5, рёбер 4 при любом выборе";
}
if(mode == 2){
addNode(g,"A",[-1.6,-1.3599999999999999],"A"); addNode(g,"B",[0,-0.08999999999999986],"B"); addNode(g,"C",[1.6,-1.3599999999999999],"C"); addNode(g,"D",[0,1.1800000000000002],"D"); addNode(g,"E",[0,2.45],"E"); addEdge(g,"A","B",1,"#be123c"); addEdge(g,"B","C",1,"#be123c"); addEdge(g,"B","D",1,"#ea580c"); addEdge(g,"D","E",1,"#16a34a");
info="Корень: E. Родитель D: E. Глубина D: 1. Уровни: E | D | B | A,C."; lineA="Корень E. Уровни: E | D | B | A,C"; lineB="Вершин 5, рёбер 4 при любом выборе";
}
  old=mode;
 }
}
]
