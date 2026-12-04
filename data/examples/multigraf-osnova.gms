[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "1 дороги"; action = "mode=0" }
new UI { type = button; label = "2 дороги"; action = "mode=1" }
new UI { type = button; label = "3 дороги"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.5,-0.35],"A"); addNode(g,"B",[4.5,-0.35],"B"); addNode(overlay,"R00",[-4.5,-0.35],""); addNode(overlay,"R01",[-2.2,-0.35],""); addNode(overlay,"R02",[2.2,-0.35],""); addNode(overlay,"R03",[4.5,-0.35],""); addEdge(overlay,"R00","R01",1,"#64748b"); addEdge(overlay,"R01","R02",1,"#64748b"); addEdge(overlay,"R02","R03",1,"#64748b");
info="Соседние вершины: A и B. Рёбер между ними: 1. Степени A и B: 1 и 1."; lineA="1 разных дорог между A и B"; lineB="Сосед у каждой вершины один";
}
if(mode == 1){
addNode(g,"A",[-4.5,-0.35],"A"); addNode(g,"B",[4.5,-0.35],"B"); addNode(overlay,"R00",[-4.5,-0.35],""); addNode(overlay,"R01",[-2.2,-0.35],""); addNode(overlay,"R02",[2.2,-0.35],""); addNode(overlay,"R03",[4.5,-0.35],""); addEdge(overlay,"R00","R01",1,"#64748b"); addEdge(overlay,"R01","R02",1,"#64748b"); addEdge(overlay,"R02","R03",1,"#64748b"); addNode(overlay,"R10",[-4.5,-0.35],""); addNode(overlay,"R11",[-2.2,1.25],""); addNode(overlay,"R12",[2.2,1.25],""); addNode(overlay,"R13",[4.5,-0.35],""); addEdge(overlay,"R10","R11",1,"#ea580c"); addEdge(overlay,"R11","R12",1,"#ea580c"); addEdge(overlay,"R12","R13",1,"#ea580c");
info="Соседние вершины: A и B. Рёбер между ними: 2. Степени A и B: 2 и 2."; lineA="2 разных дорог между A и B"; lineB="Сосед у каждой вершины один";
}
if(mode == 2){
addNode(g,"A",[-4.5,-0.35],"A"); addNode(g,"B",[4.5,-0.35],"B"); addNode(overlay,"R00",[-4.5,-0.35],""); addNode(overlay,"R01",[-2.2,-0.35],""); addNode(overlay,"R02",[2.2,-0.35],""); addNode(overlay,"R03",[4.5,-0.35],""); addEdge(overlay,"R00","R01",1,"#64748b"); addEdge(overlay,"R01","R02",1,"#64748b"); addEdge(overlay,"R02","R03",1,"#64748b"); addNode(overlay,"R10",[-4.5,-0.35],""); addNode(overlay,"R11",[-2.2,1.25],""); addNode(overlay,"R12",[2.2,1.25],""); addNode(overlay,"R13",[4.5,-0.35],""); addEdge(overlay,"R10","R11",1,"#ea580c"); addEdge(overlay,"R11","R12",1,"#ea580c"); addEdge(overlay,"R12","R13",1,"#ea580c"); addNode(overlay,"R20",[-4.5,-0.35],""); addNode(overlay,"R21",[-2.2,-1.9500000000000002],""); addNode(overlay,"R22",[2.2,-1.9500000000000002],""); addNode(overlay,"R23",[4.5,-0.35],""); addEdge(overlay,"R20","R21",1,"#16a34a"); addEdge(overlay,"R21","R22",1,"#16a34a"); addEdge(overlay,"R22","R23",1,"#16a34a");
info="Соседние вершины: A и B. Рёбер между ними: 3. Степени A и B: 3 и 3."; lineA="3 разных дорог между A и B"; lineB="Сосед у каждой вершины один";
}
  old=mode;
 }
}
]
