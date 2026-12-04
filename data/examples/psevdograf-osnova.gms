[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Только дорога AB"; action = "mode=0" }
new UI { type = button; label = "Добавить петлю A"; action = "mode=1" }
new UI { type = button; label = "Добавить вторую дорогу"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.5,-0.35],"A"); addNode(g,"B",[4.5,-0.35],"B"); addNode(overlay,"R00",[-4.5,-0.35],""); addNode(overlay,"R01",[-2.2,-0.35],""); addNode(overlay,"R02",[2.2,-0.35],""); addNode(overlay,"R03",[4.5,-0.35],""); addEdge(overlay,"R00","R01",1,"#64748b"); addEdge(overlay,"R01","R02",1,"#64748b"); addEdge(overlay,"R02","R03",1,"#64748b");
info="Рёбер: 1. Степень A: 1. Степень B: 1. Петли нет."; lineA="Петля — одно ребро, два конца у A"; lineB="";
}
if(mode == 1){
addNode(g,"A",[-4.5,-0.35],"A"); addNode(g,"B",[4.5,-0.35],"B"); addNode(overlay,"R00",[-4.5,-0.35],""); addNode(overlay,"R01",[-2.2,-0.35],""); addNode(overlay,"R02",[2.2,-0.35],""); addNode(overlay,"R03",[4.5,-0.35],""); addEdge(overlay,"R00","R01",1,"#64748b"); addEdge(overlay,"R01","R02",1,"#64748b"); addEdge(overlay,"R02","R03",1,"#64748b"); addNode(overlay,"loop0",[-4.5,-0.35],""); addNode(overlay,"loop1",[-5.7,0.65],""); addNode(overlay,"loop2",[-5.35,1.72],""); addNode(overlay,"loop3",[-4.5,2.02],""); addNode(overlay,"loop4",[-3.65,1.72],""); addNode(overlay,"loop5",[-3.3,0.65],""); addNode(overlay,"loop6",[-4.5,-0.35],""); addEdge(overlay,"loop0","loop1",1,"#be123c"); addEdge(overlay,"loop1","loop2",1,"#be123c"); addEdge(overlay,"loop2","loop3",1,"#be123c"); addEdge(overlay,"loop3","loop4",1,"#be123c"); addEdge(overlay,"loop4","loop5",1,"#be123c"); addEdge(overlay,"loop5","loop6",1,"#be123c");
info="Рёбер: 2. Степень A: 3. Степень B: 1. Петля вносит два конца в степень A."; lineA="Петля — одно ребро, два конца у A"; lineB="";
}
if(mode == 2){
addNode(g,"A",[-4.5,-0.35],"A"); addNode(g,"B",[4.5,-0.35],"B"); addNode(overlay,"R00",[-4.5,-0.35],""); addNode(overlay,"R01",[-2.2,-0.35],""); addNode(overlay,"R02",[2.2,-0.35],""); addNode(overlay,"R03",[4.5,-0.35],""); addEdge(overlay,"R00","R01",1,"#64748b"); addEdge(overlay,"R01","R02",1,"#64748b"); addEdge(overlay,"R02","R03",1,"#64748b"); addNode(overlay,"R10",[-4.5,-0.35],""); addNode(overlay,"R11",[-2.2,1.25],""); addNode(overlay,"R12",[2.2,1.25],""); addNode(overlay,"R13",[4.5,-0.35],""); addEdge(overlay,"R10","R11",1,"#ea580c"); addEdge(overlay,"R11","R12",1,"#ea580c"); addEdge(overlay,"R12","R13",1,"#ea580c"); addNode(overlay,"loop0",[-4.5,-0.35],""); addNode(overlay,"loop1",[-5.7,0.65],""); addNode(overlay,"loop2",[-5.35,1.72],""); addNode(overlay,"loop3",[-4.5,2.02],""); addNode(overlay,"loop4",[-3.65,1.72],""); addNode(overlay,"loop5",[-3.3,0.65],""); addNode(overlay,"loop6",[-4.5,-0.35],""); addEdge(overlay,"loop0","loop1",1,"#be123c"); addEdge(overlay,"loop1","loop2",1,"#be123c"); addEdge(overlay,"loop2","loop3",1,"#be123c"); addEdge(overlay,"loop3","loop4",1,"#be123c"); addEdge(overlay,"loop4","loop5",1,"#be123c"); addEdge(overlay,"loop5","loop6",1,"#be123c");
info="Рёбер: 3. Степень A: 4. Степень B: 2. Петля вносит два конца в степень A."; lineA="Петля — одно ребро, два конца у A"; lineB="";
}
  old=mode;
 }
}
]
