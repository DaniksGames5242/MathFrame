[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Чётные среди 1, 2, 3"; action = "mode=0" }
new UI { type = button; label = "Оставить только 1 и 3"; action = "mode=1" }
new UI { type = button; label = "Оставить пустое S"; action = "mode=2" }
new UI { type = button; label = "Разрешить два свидетеля"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"h0",[-1.225,3.75],"x"); addNode(g,"h1",[1.225,3.75],"P(x)"); addNode(g,"r0c0",[-1.225,2.6],"1"); addNode(g,"r0c1",[1.225,2.6],"0"); addNode(g,"r1c0",[-1.225,1.32],"2"); addNode(g,"r1c1",[1.225,1.32],"1"); addNode(g,"r2c0",[-1.225,0.040000000000000036],"3"); addNode(g,"r2c1",[1.225,0.040000000000000036],"0"); addNode(overlay,"cell1c1x0",[0.9750000000000001,1],""); addNode(overlay,"cell1c1x1",[1.475,1],""); addEdge(overlay,"cell1c1x0","cell1c1x1",1,"#16a34a"); addNode(overlay,"good1x0",[-1.705,0.8600000000000001],""); addNode(overlay,"good1x1",[1.705,0.8600000000000001],""); addNode(overlay,"good1x2",[1.705,1.78],""); addNode(overlay,"good1x3",[-1.705,1.78],""); addNode(overlay,"good1x4",[-1.705,0.8600000000000001],""); addEdge(overlay,"good1x0","good1x1",1,"#0891b2"); addEdge(overlay,"good1x1","good1x2",1,"#0891b2"); addEdge(overlay,"good1x2","good1x3",1,"#0891b2"); addEdge(overlay,"good1x3","good1x4",1,"#0891b2");
info="Перебираем {1,2,3}. P: x чётно. ∀x∈S P(x): ложно; ∃x∈S P(x): истинно. Свидетель: x=2."; lineA="Зелёный штрих обозначает истинность."; lineB="Бирюзовая рамка — один свидетель.";
}
if(mode == 1){
addNode(g,"h0",[-1.225,3.75],"x"); addNode(g,"h1",[1.225,3.75],"P(x)"); addNode(g,"r0c0",[-1.225,2.6],"1"); addNode(g,"r0c1",[1.225,2.6],"0"); addNode(g,"r1c0",[-1.225,1.32],"3"); addNode(g,"r1c1",[1.225,1.32],"0");
info="Перебираем {1,3}. P: x чётно. ∀x∈S P(x): ложно; ∃x∈S P(x): ложно. Свидетеля нет."; lineA="Зелёный штрих обозначает истинность."; lineB="Бирюзовая рамка — один свидетель.";
}
if(mode == 2){
addNode(g,"h0",[-1.225,3.75],"x"); addNode(g,"h1",[1.225,3.75],"P(x)"); addNode(g,"none",[0,1.3],"Нет элементов");
info="Перебираем ∅. P: x чётно. ∀x∈S P(x): истинно; ∃x∈S P(x): ложно. Свидетеля нет."; lineA="Зелёный штрих обозначает истинность."; lineB="Бирюзовая рамка — один свидетель.";
}
if(mode == 3){
addNode(g,"h0",[-1.225,3.75],"x"); addNode(g,"h1",[1.225,3.75],"P(x)"); addNode(g,"r0c0",[-1.225,2.6],"0"); addNode(g,"r0c1",[1.225,2.6],"1"); addNode(g,"r1c0",[-1.225,1.32],"1"); addNode(g,"r1c1",[1.225,1.32],"0"); addNode(g,"r2c0",[-1.225,0.040000000000000036],"2"); addNode(g,"r2c1",[1.225,0.040000000000000036],"1"); addNode(overlay,"cell0c1x0",[0.9750000000000001,2.2800000000000002],""); addNode(overlay,"cell0c1x1",[1.475,2.2800000000000002],""); addEdge(overlay,"cell0c1x0","cell0c1x1",1,"#16a34a"); addNode(overlay,"cell2c1x0",[0.9750000000000001,-0.27999999999999997],""); addNode(overlay,"cell2c1x1",[1.475,-0.27999999999999997],""); addEdge(overlay,"cell2c1x0","cell2c1x1",1,"#16a34a"); addNode(overlay,"good0x0",[-1.705,2.14],""); addNode(overlay,"good0x1",[1.705,2.14],""); addNode(overlay,"good0x2",[1.705,3.06],""); addNode(overlay,"good0x3",[-1.705,3.06],""); addNode(overlay,"good0x4",[-1.705,2.14],""); addEdge(overlay,"good0x0","good0x1",1,"#0891b2"); addEdge(overlay,"good0x1","good0x2",1,"#0891b2"); addEdge(overlay,"good0x2","good0x3",1,"#0891b2"); addEdge(overlay,"good0x3","good0x4",1,"#0891b2");
info="Перебираем {0,1,2}. P: x чётно. ∀x∈S P(x): ложно; ∃x∈S P(x): истинно. Свидетель: x=0."; lineA="Зелёный штрих обозначает истинность."; lineB="Бирюзовая рамка — один свидетель.";
}
  old=mode;
 }
}
]
