[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Начать с P∨¬P"; action = "mode=0" }
new UI { type = button; label = "Сравнить с P→Q"; action = "mode=1" }
new UI { type = button; label = "Взять (P∧Q)→P"; action = "mode=2" }
new UI { type = button; label = "Взять P↔Q"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"h0",[-5,3.7],"P"); addNode(g,"h1",[-2.5,3.7],"Q"); addNode(g,"h2",[0,3.7],"P∨¬P"); addNode(g,"r0c0",[-5,2.6],"0"); addNode(g,"r1c0",[-5,1.3],"0"); addNode(g,"r2c0",[-5,0],"1"); addNode(g,"r3c0",[-5,-1.3],"1"); addNode(g,"r0c1",[-2.5,2.6],"0"); addNode(g,"r1c1",[-2.5,1.3],"1"); addNode(g,"r2c1",[-2.5,0],"0"); addNode(g,"r3c1",[-2.5,-1.3],"1"); addNode(g,"r0c2",[0,2.6],"1"); addNode(g,"r1c2",[0,1.3],"1"); addNode(g,"r2c2",[0,0],"1"); addNode(g,"r3c2",[0,-1.3],"1"); addNode(overlay,"cell0c2x0",[-0.25,2.27],""); addNode(overlay,"cell0c2x1",[0.25,2.27],""); addEdge(overlay,"cell0c2x0","cell0c2x1",1,"#16a34a"); addNode(overlay,"cell1c2x0",[-0.25,0.97],""); addNode(overlay,"cell1c2x1",[0.25,0.97],""); addEdge(overlay,"cell1c2x0","cell1c2x1",1,"#16a34a"); addNode(overlay,"cell2c2x0",[-0.25,-0.33],""); addNode(overlay,"cell2c2x1",[0.25,-0.33],""); addEdge(overlay,"cell2c2x0","cell2c2x1",1,"#16a34a"); addNode(overlay,"cell3c2x0",[-0.25,-1.6300000000000001],""); addNode(overlay,"cell3c2x1",[0.25,-1.6300000000000001],""); addEdge(overlay,"cell3c2x0","cell3c2x1",1,"#16a34a");
info="P∨¬P: единиц 4, нулей 0. Это тавтология. Все строки подтверждают свойство."; lineA="Зелёный штрих отмечает истинный результат."; lineB="Розовая рамка — первый ложный набор.";
}
if(mode == 1){
addNode(g,"h0",[-5,3.7],"P"); addNode(g,"h1",[-2.5,3.7],"Q"); addNode(g,"h2",[0,3.7],"P→Q"); addNode(g,"r0c0",[-5,2.6],"0"); addNode(g,"r1c0",[-5,1.3],"0"); addNode(g,"r2c0",[-5,0],"1"); addNode(g,"r3c0",[-5,-1.3],"1"); addNode(g,"r0c1",[-2.5,2.6],"0"); addNode(g,"r1c1",[-2.5,1.3],"1"); addNode(g,"r2c1",[-2.5,0],"0"); addNode(g,"r3c1",[-2.5,-1.3],"1"); addNode(g,"r0c2",[0,2.6],"1"); addNode(g,"r1c2",[0,1.3],"1"); addNode(g,"r2c2",[0,0],"0"); addNode(g,"r3c2",[0,-1.3],"1"); addNode(overlay,"cell0c2x0",[-0.25,2.27],""); addNode(overlay,"cell0c2x1",[0.25,2.27],""); addEdge(overlay,"cell0c2x0","cell0c2x1",1,"#16a34a"); addNode(overlay,"cell1c2x0",[-0.25,0.97],""); addNode(overlay,"cell1c2x1",[0.25,0.97],""); addEdge(overlay,"cell1c2x0","cell1c2x1",1,"#16a34a"); addNode(overlay,"cell3c2x0",[-0.25,-1.6300000000000001],""); addNode(overlay,"cell3c2x1",[0.25,-1.6300000000000001],""); addEdge(overlay,"cell3c2x0","cell3c2x1",1,"#16a34a"); addNode(overlay,"bad2x0",[-5.55,-0.48],""); addNode(overlay,"bad2x1",[0.45,-0.48],""); addNode(overlay,"bad2x2",[0.45,0.48],""); addNode(overlay,"bad2x3",[-5.55,0.48],""); addNode(overlay,"bad2x4",[-5.55,-0.48],""); addEdge(overlay,"bad2x0","bad2x1",1,"#be123c"); addEdge(overlay,"bad2x1","bad2x2",1,"#be123c"); addEdge(overlay,"bad2x2","bad2x3",1,"#be123c"); addEdge(overlay,"bad2x3","bad2x4",1,"#be123c");
info="P→Q: единиц 3, нулей 1. Это не тавтология. Контрстрока 10."; lineA="Зелёный штрих отмечает истинный результат."; lineB="Розовая рамка — первый ложный набор.";
}
if(mode == 2){
addNode(g,"h0",[-5,3.7],"P"); addNode(g,"h1",[-2.5,3.7],"Q"); addNode(g,"h2",[0,3.7],"(P∧Q)→P"); addNode(g,"r0c0",[-5,2.6],"0"); addNode(g,"r1c0",[-5,1.3],"0"); addNode(g,"r2c0",[-5,0],"1"); addNode(g,"r3c0",[-5,-1.3],"1"); addNode(g,"r0c1",[-2.5,2.6],"0"); addNode(g,"r1c1",[-2.5,1.3],"1"); addNode(g,"r2c1",[-2.5,0],"0"); addNode(g,"r3c1",[-2.5,-1.3],"1"); addNode(g,"r0c2",[0,2.6],"1"); addNode(g,"r1c2",[0,1.3],"1"); addNode(g,"r2c2",[0,0],"1"); addNode(g,"r3c2",[0,-1.3],"1"); addNode(overlay,"cell0c2x0",[-0.25,2.27],""); addNode(overlay,"cell0c2x1",[0.25,2.27],""); addEdge(overlay,"cell0c2x0","cell0c2x1",1,"#16a34a"); addNode(overlay,"cell1c2x0",[-0.25,0.97],""); addNode(overlay,"cell1c2x1",[0.25,0.97],""); addEdge(overlay,"cell1c2x0","cell1c2x1",1,"#16a34a"); addNode(overlay,"cell2c2x0",[-0.25,-0.33],""); addNode(overlay,"cell2c2x1",[0.25,-0.33],""); addEdge(overlay,"cell2c2x0","cell2c2x1",1,"#16a34a"); addNode(overlay,"cell3c2x0",[-0.25,-1.6300000000000001],""); addNode(overlay,"cell3c2x1",[0.25,-1.6300000000000001],""); addEdge(overlay,"cell3c2x0","cell3c2x1",1,"#16a34a");
info="(P∧Q)→P: единиц 4, нулей 0. Это тавтология. Все строки подтверждают свойство."; lineA="Зелёный штрих отмечает истинный результат."; lineB="Розовая рамка — первый ложный набор.";
}
if(mode == 3){
addNode(g,"h0",[-5,3.7],"P"); addNode(g,"h1",[-2.5,3.7],"Q"); addNode(g,"h2",[0,3.7],"P↔Q"); addNode(g,"r0c0",[-5,2.6],"0"); addNode(g,"r1c0",[-5,1.3],"0"); addNode(g,"r2c0",[-5,0],"1"); addNode(g,"r3c0",[-5,-1.3],"1"); addNode(g,"r0c1",[-2.5,2.6],"0"); addNode(g,"r1c1",[-2.5,1.3],"1"); addNode(g,"r2c1",[-2.5,0],"0"); addNode(g,"r3c1",[-2.5,-1.3],"1"); addNode(g,"r0c2",[0,2.6],"1"); addNode(g,"r1c2",[0,1.3],"0"); addNode(g,"r2c2",[0,0],"0"); addNode(g,"r3c2",[0,-1.3],"1"); addNode(overlay,"cell0c2x0",[-0.25,2.27],""); addNode(overlay,"cell0c2x1",[0.25,2.27],""); addEdge(overlay,"cell0c2x0","cell0c2x1",1,"#16a34a"); addNode(overlay,"cell3c2x0",[-0.25,-1.6300000000000001],""); addNode(overlay,"cell3c2x1",[0.25,-1.6300000000000001],""); addEdge(overlay,"cell3c2x0","cell3c2x1",1,"#16a34a"); addNode(overlay,"bad1x0",[-5.55,0.8200000000000001],""); addNode(overlay,"bad1x1",[0.45,0.8200000000000001],""); addNode(overlay,"bad1x2",[0.45,1.78],""); addNode(overlay,"bad1x3",[-5.55,1.78],""); addNode(overlay,"bad1x4",[-5.55,0.8200000000000001],""); addEdge(overlay,"bad1x0","bad1x1",1,"#be123c"); addEdge(overlay,"bad1x1","bad1x2",1,"#be123c"); addEdge(overlay,"bad1x2","bad1x3",1,"#be123c"); addEdge(overlay,"bad1x3","bad1x4",1,"#be123c");
info="P↔Q: единиц 2, нулей 2. Это не тавтология. Контрстрока 01."; lineA="Зелёный штрих отмечает истинный результат."; lineB="Розовая рамка — первый ложный набор.";
}
  old=mode;
 }
}
]
