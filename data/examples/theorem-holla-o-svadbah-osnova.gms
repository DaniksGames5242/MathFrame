[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Хороший граф: вся левая доля"; action = "mode=0" }
new UI { type = button; label = "Плохой граф: вся левая доля"; action = "mode=1" }
new UI { type = button; label = "Плохой граф: только A и B"; action = "mode=2" }
new UI { type = button; label = "Вернуть хорошие рёбра для A и B"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-3.8,2],"[A]"); addNode(g,"B",[-3.8,0],"[B]"); addNode(g,"C",[-3.8,-2],"[C]"); addNode(g,"X",[3.8,2],"[X]"); addNode(g,"Y",[3.8,0],"[Y]"); addNode(g,"Z",[3.8,-2],"[Z]"); addEdge(g,"A","X",1,"#16a34a"); addEdge(g,"A","Y",1,"#16a34a"); addEdge(g,"B","X",1,"#16a34a"); addEdge(g,"B","Z",1,"#16a34a"); addEdge(g,"C","Z",1,"#16a34a");
info="S={A, B, C}, N(S)={X, Y, Z}; 3 → 3. Условие Холла выполнено."; lineA="|S| = 3; |N(S)| = 3"; lineB="Есть паросочетание для всех слева.";
}
if(mode == 1){
addNode(g,"A",[-3.8,2],"[A]"); addNode(g,"B",[-3.8,0],"[B]"); addNode(g,"C",[-3.8,-2],"[C]"); addNode(g,"X",[3.8,2],"[X]"); addNode(g,"Y",[3.8,0],"[Y]"); addNode(g,"Z",[3.8,-2],"[Z]"); addEdge(g,"A","X",1,"#16a34a"); addEdge(g,"B","X",1,"#16a34a"); addEdge(g,"C","Y",1,"#16a34a"); addEdge(g,"C","Z",1,"#16a34a");
info="S={A, B, C}, N(S)={X, Y, Z}; 3 → 3. Условие Холла нарушено на {A, B}."; lineA="|S| = 3; |N(S)| = 3"; lineB="Мало общих вариантов для подгруппы.";
}
if(mode == 2){
addNode(g,"A",[-3.8,2],"[A]"); addNode(g,"B",[-3.8,0],"[B]"); addNode(g,"C",[-3.8,-2],"C"); addNode(g,"X",[3.8,2],"[X]"); addNode(g,"Y",[3.8,0],"Y"); addNode(g,"Z",[3.8,-2],"Z"); addEdge(g,"A","X",1,"#be123c"); addEdge(g,"B","X",1,"#be123c"); addEdge(g,"C","Y",1,"#64748b"); addEdge(g,"C","Z",1,"#64748b");
info="S={A, B}, N(S)={X}; 2 → 1. Условие Холла нарушено на {A, B}."; lineA="|S| = 2; |N(S)| = 1"; lineB="Мало общих вариантов для подгруппы.";
}
if(mode == 3){
addNode(g,"A",[-3.8,2],"[A]"); addNode(g,"B",[-3.8,0],"[B]"); addNode(g,"C",[-3.8,-2],"C"); addNode(g,"X",[3.8,2],"[X]"); addNode(g,"Y",[3.8,0],"[Y]"); addNode(g,"Z",[3.8,-2],"[Z]"); addEdge(g,"A","X",1,"#16a34a"); addEdge(g,"A","Y",1,"#16a34a"); addEdge(g,"B","X",1,"#16a34a"); addEdge(g,"B","Z",1,"#16a34a"); addEdge(g,"C","Z",1,"#64748b");
info="S={A, B}, N(S)={X, Y, Z}; 2 → 3. Условие Холла выполнено."; lineA="|S| = 2; |N(S)| = 3"; lineB="Есть паросочетание для всех слева.";
}
  old=mode;
 }
}
]
