[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Проецировать (x,y) в (x,0)"; action = "mode=0" }
new UI { type = button; label = "Заменить на (x/2,0)"; action = "mode=1" }
new UI { type = button; label = "Выбрать целью одну точку O"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"P",[3,1.7],"P"); addNode(g,"O",[0,0],"O"); addNode(g,"Q",[3,0],"Q=r(P)"); addNode(overlay,"box0",[-4,-2],""); addNode(overlay,"box1",[4,-2],""); addNode(overlay,"box2",[4,2],""); addNode(overlay,"box3",[-4,2],""); addNode(overlay,"box4",[-4,-2],""); addEdge(overlay,"box0","box1",1,"#64748b"); addEdge(overlay,"box1","box2",1,"#64748b"); addEdge(overlay,"box2","box3",1,"#64748b"); addEdge(overlay,"box3","box4",1,"#64748b"); addNode(overlay,"axis0",[-4,0],""); addNode(overlay,"axis1",[4,0],""); addEdge(overlay,"axis0","axis1",1,"#ea580c"); addNode(overlay,"travel0",[3,1.7],""); addNode(overlay,"travel1",[3,0],""); addEdge(overlay,"travel0","travel1",1,"#16a34a");
info="Цель отрезок: P↦(3;0), Q↦(3;0). Q остаётся на месте; это ретракция."; lineA="Смотрим, неподвижны ли точки цели."; lineB="Оранжевый отрезок — пример подпространства.";
}
if(mode == 1){
addNode(g,"P",[3,1.7],"P"); addNode(g,"O",[0,0],"O"); addNode(g,"U",[1.5,0],"r(P)"); addNode(g,"Q",[3,0],"Q"); addNode(overlay,"box0",[-4,-2],""); addNode(overlay,"box1",[4,-2],""); addNode(overlay,"box2",[4,2],""); addNode(overlay,"box3",[-4,2],""); addNode(overlay,"box4",[-4,-2],""); addEdge(overlay,"box0","box1",1,"#64748b"); addEdge(overlay,"box1","box2",1,"#64748b"); addEdge(overlay,"box2","box3",1,"#64748b"); addEdge(overlay,"box3","box4",1,"#64748b"); addNode(overlay,"axis0",[-4,0],""); addNode(overlay,"axis1",[4,0],""); addEdge(overlay,"axis0","axis1",1,"#ea580c"); addNode(overlay,"travel0",[3,1.7],""); addNode(overlay,"travel1",[1.5,0],""); addEdge(overlay,"travel0","travel1",1,"#be123c"); addNode(overlay,"wrong0",[3,0],""); addNode(overlay,"wrong1",[1.5,0],""); addEdge(overlay,"wrong0","wrong1",1,"#be123c");
info="Цель отрезок: P↦(1,5;0), Q↦(1,5;0). Q сдвинулся; это не ретракция."; lineA="Смотрим, неподвижны ли точки цели."; lineB="Оранжевый отрезок — пример подпространства.";
}
if(mode == 2){
addNode(g,"P",[3,1.7],"P"); addNode(g,"O",[0,0],"O=r(P)"); addNode(g,"Q",[3,0],"Q"); addNode(overlay,"box0",[-4,-2],""); addNode(overlay,"box1",[4,-2],""); addNode(overlay,"box2",[4,2],""); addNode(overlay,"box3",[-4,2],""); addNode(overlay,"box4",[-4,-2],""); addEdge(overlay,"box0","box1",1,"#64748b"); addEdge(overlay,"box1","box2",1,"#64748b"); addEdge(overlay,"box2","box3",1,"#64748b"); addEdge(overlay,"box3","box4",1,"#64748b"); addNode(overlay,"axis0",[-4,0],""); addNode(overlay,"axis1",[4,0],""); addEdge(overlay,"axis0","axis1",1,"#ea580c"); addNode(overlay,"travel0",[3,1.7],""); addNode(overlay,"travel1",[0,0],""); addEdge(overlay,"travel0","travel1",1,"#16a34a");
info="Цель {O}: P↦O и O↦O. Это ретракция на точку."; lineA="Смотрим, неподвижны ли точки цели."; lineB="Оранжевый отрезок — пример подпространства.";
}
  old=mode;
 }
}
]
