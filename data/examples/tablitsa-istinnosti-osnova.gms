[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Импликация, строка 00"; action = "mode=0" }
new UI { type = button; label = "Импликация, строка 10"; action = "mode=1" }
new UI { type = button; label = "Импликация, строка 01"; action = "mode=2" }
new UI { type = button; label = "Сменить формулу на P∧Q"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"h0",[-5,3.7],"P"); addNode(g,"h1",[-2.5,3.7],"Q"); addNode(g,"h2",[0,3.7],"P→Q"); addNode(g,"r0c0",[-5,2.6],"0"); addNode(g,"r1c0",[-5,1.3],"0"); addNode(g,"r2c0",[-5,0],"1"); addNode(g,"r3c0",[-5,-1.3],"1"); addNode(g,"r0c1",[-2.5,2.6],"0"); addNode(g,"r1c1",[-2.5,1.3],"1"); addNode(g,"r2c1",[-2.5,0],"0"); addNode(g,"r3c1",[-2.5,-1.3],"1"); addNode(g,"r0c2",[0,2.6],"1"); addNode(g,"r1c2",[0,1.3],"1"); addNode(g,"r2c2",[0,0],"0"); addNode(g,"r3c2",[0,-1.3],"1"); addNode(overlay,"cell0c2x0",[-0.25,2.27],""); addNode(overlay,"cell0c2x1",[0.25,2.27],""); addEdge(overlay,"cell0c2x0","cell0c2x1",1,"#16a34a"); addNode(overlay,"cell1c2x0",[-0.25,0.97],""); addNode(overlay,"cell1c2x1",[0.25,0.97],""); addEdge(overlay,"cell1c2x0","cell1c2x1",1,"#16a34a"); addNode(overlay,"cell3c2x0",[-0.25,-1.6300000000000001],""); addNode(overlay,"cell3c2x1",[0.25,-1.6300000000000001],""); addEdge(overlay,"cell3c2x0","cell3c2x1",1,"#16a34a"); addNode(overlay,"probe0x0",[-5.55,2.12],""); addNode(overlay,"probe0x1",[0.45,2.12],""); addNode(overlay,"probe0x2",[0.45,3.08],""); addNode(overlay,"probe0x3",[-5.55,3.08],""); addNode(overlay,"probe0x4",[-5.55,2.12],""); addEdge(overlay,"probe0x0","probe0x1",1,"#ea580c"); addEdge(overlay,"probe0x1","probe0x2",1,"#ea580c"); addEdge(overlay,"probe0x2","probe0x3",1,"#ea580c"); addEdge(overlay,"probe0x3","probe0x4",1,"#ea580c");
info="Формула P→Q. Строка 00: значение 1. Столбец 1101."; lineA="Зелёный штрих отмечает истинный результат."; lineB="Оранжевая рамка — выбранный набор.";
}
if(mode == 1){
addNode(g,"h0",[-5,3.7],"P"); addNode(g,"h1",[-2.5,3.7],"Q"); addNode(g,"h2",[0,3.7],"P→Q"); addNode(g,"r0c0",[-5,2.6],"0"); addNode(g,"r1c0",[-5,1.3],"0"); addNode(g,"r2c0",[-5,0],"1"); addNode(g,"r3c0",[-5,-1.3],"1"); addNode(g,"r0c1",[-2.5,2.6],"0"); addNode(g,"r1c1",[-2.5,1.3],"1"); addNode(g,"r2c1",[-2.5,0],"0"); addNode(g,"r3c1",[-2.5,-1.3],"1"); addNode(g,"r0c2",[0,2.6],"1"); addNode(g,"r1c2",[0,1.3],"1"); addNode(g,"r2c2",[0,0],"0"); addNode(g,"r3c2",[0,-1.3],"1"); addNode(overlay,"cell0c2x0",[-0.25,2.27],""); addNode(overlay,"cell0c2x1",[0.25,2.27],""); addEdge(overlay,"cell0c2x0","cell0c2x1",1,"#16a34a"); addNode(overlay,"cell1c2x0",[-0.25,0.97],""); addNode(overlay,"cell1c2x1",[0.25,0.97],""); addEdge(overlay,"cell1c2x0","cell1c2x1",1,"#16a34a"); addNode(overlay,"cell3c2x0",[-0.25,-1.6300000000000001],""); addNode(overlay,"cell3c2x1",[0.25,-1.6300000000000001],""); addEdge(overlay,"cell3c2x0","cell3c2x1",1,"#16a34a"); addNode(overlay,"probe2x0",[-5.55,-0.48],""); addNode(overlay,"probe2x1",[0.45,-0.48],""); addNode(overlay,"probe2x2",[0.45,0.48],""); addNode(overlay,"probe2x3",[-5.55,0.48],""); addNode(overlay,"probe2x4",[-5.55,-0.48],""); addEdge(overlay,"probe2x0","probe2x1",1,"#ea580c"); addEdge(overlay,"probe2x1","probe2x2",1,"#ea580c"); addEdge(overlay,"probe2x2","probe2x3",1,"#ea580c"); addEdge(overlay,"probe2x3","probe2x4",1,"#ea580c");
info="Формула P→Q. Строка 10: значение 0. Столбец 1101."; lineA="Зелёный штрих отмечает истинный результат."; lineB="Оранжевая рамка — выбранный набор.";
}
if(mode == 2){
addNode(g,"h0",[-5,3.7],"P"); addNode(g,"h1",[-2.5,3.7],"Q"); addNode(g,"h2",[0,3.7],"P→Q"); addNode(g,"r0c0",[-5,2.6],"0"); addNode(g,"r1c0",[-5,1.3],"0"); addNode(g,"r2c0",[-5,0],"1"); addNode(g,"r3c0",[-5,-1.3],"1"); addNode(g,"r0c1",[-2.5,2.6],"0"); addNode(g,"r1c1",[-2.5,1.3],"1"); addNode(g,"r2c1",[-2.5,0],"0"); addNode(g,"r3c1",[-2.5,-1.3],"1"); addNode(g,"r0c2",[0,2.6],"1"); addNode(g,"r1c2",[0,1.3],"1"); addNode(g,"r2c2",[0,0],"0"); addNode(g,"r3c2",[0,-1.3],"1"); addNode(overlay,"cell0c2x0",[-0.25,2.27],""); addNode(overlay,"cell0c2x1",[0.25,2.27],""); addEdge(overlay,"cell0c2x0","cell0c2x1",1,"#16a34a"); addNode(overlay,"cell1c2x0",[-0.25,0.97],""); addNode(overlay,"cell1c2x1",[0.25,0.97],""); addEdge(overlay,"cell1c2x0","cell1c2x1",1,"#16a34a"); addNode(overlay,"cell3c2x0",[-0.25,-1.6300000000000001],""); addNode(overlay,"cell3c2x1",[0.25,-1.6300000000000001],""); addEdge(overlay,"cell3c2x0","cell3c2x1",1,"#16a34a"); addNode(overlay,"probe1x0",[-5.55,0.8200000000000001],""); addNode(overlay,"probe1x1",[0.45,0.8200000000000001],""); addNode(overlay,"probe1x2",[0.45,1.78],""); addNode(overlay,"probe1x3",[-5.55,1.78],""); addNode(overlay,"probe1x4",[-5.55,0.8200000000000001],""); addEdge(overlay,"probe1x0","probe1x1",1,"#ea580c"); addEdge(overlay,"probe1x1","probe1x2",1,"#ea580c"); addEdge(overlay,"probe1x2","probe1x3",1,"#ea580c"); addEdge(overlay,"probe1x3","probe1x4",1,"#ea580c");
info="Формула P→Q. Строка 01: значение 1. Столбец 1101."; lineA="Зелёный штрих отмечает истинный результат."; lineB="Оранжевая рамка — выбранный набор.";
}
if(mode == 3){
addNode(g,"h0",[-5,3.7],"P"); addNode(g,"h1",[-2.5,3.7],"Q"); addNode(g,"h2",[0,3.7],"P∧Q"); addNode(g,"r0c0",[-5,2.6],"0"); addNode(g,"r1c0",[-5,1.3],"0"); addNode(g,"r2c0",[-5,0],"1"); addNode(g,"r3c0",[-5,-1.3],"1"); addNode(g,"r0c1",[-2.5,2.6],"0"); addNode(g,"r1c1",[-2.5,1.3],"1"); addNode(g,"r2c1",[-2.5,0],"0"); addNode(g,"r3c1",[-2.5,-1.3],"1"); addNode(g,"r0c2",[0,2.6],"0"); addNode(g,"r1c2",[0,1.3],"0"); addNode(g,"r2c2",[0,0],"0"); addNode(g,"r3c2",[0,-1.3],"1"); addNode(overlay,"cell3c2x0",[-0.25,-1.6300000000000001],""); addNode(overlay,"cell3c2x1",[0.25,-1.6300000000000001],""); addEdge(overlay,"cell3c2x0","cell3c2x1",1,"#16a34a"); addNode(overlay,"probe3x0",[-5.55,-1.78],""); addNode(overlay,"probe3x1",[0.45,-1.78],""); addNode(overlay,"probe3x2",[0.45,-0.8200000000000001],""); addNode(overlay,"probe3x3",[-5.55,-0.8200000000000001],""); addNode(overlay,"probe3x4",[-5.55,-1.78],""); addEdge(overlay,"probe3x0","probe3x1",1,"#ea580c"); addEdge(overlay,"probe3x1","probe3x2",1,"#ea580c"); addEdge(overlay,"probe3x2","probe3x3",1,"#ea580c"); addEdge(overlay,"probe3x3","probe3x4",1,"#ea580c");
info="Формула P∧Q. Строка 11: значение 1. Столбец 0001."; lineA="Зелёный штрих отмечает истинный результат."; lineB="Оранжевая рамка — выбранный набор.";
}
  old=mode;
 }
}
]
