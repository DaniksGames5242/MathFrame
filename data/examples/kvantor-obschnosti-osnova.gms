[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Все значения меньше 4"; action = "mode=0" }
new UI { type = button; label = "Добавить 0 к положительным"; action = "mode=1" }
new UI { type = button; label = "Ограничить перебор пустым S"; action = "mode=2" }
new UI { type = button; label = "Вернуть положительные значения"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"h0",[-1.225,3.75],"x"); addNode(g,"h1",[1.225,3.75],"P(x)"); addNode(g,"r0c0",[-1.225,2.6],"1"); addNode(g,"r0c1",[1.225,2.6],"1"); addNode(g,"r1c0",[-1.225,1.32],"2"); addNode(g,"r1c1",[1.225,1.32],"1"); addNode(g,"r2c0",[-1.225,0.040000000000000036],"3"); addNode(g,"r2c1",[1.225,0.040000000000000036],"1"); addNode(overlay,"cell0c1x0",[0.9750000000000001,2.2800000000000002],""); addNode(overlay,"cell0c1x1",[1.475,2.2800000000000002],""); addEdge(overlay,"cell0c1x0","cell0c1x1",1,"#16a34a"); addNode(overlay,"cell1c1x0",[0.9750000000000001,1],""); addNode(overlay,"cell1c1x1",[1.475,1],""); addEdge(overlay,"cell1c1x0","cell1c1x1",1,"#16a34a"); addNode(overlay,"cell2c1x0",[0.9750000000000001,-0.27999999999999997],""); addNode(overlay,"cell2c1x1",[1.475,-0.27999999999999997],""); addEdge(overlay,"cell2c1x0","cell2c1x1",1,"#16a34a");
info="Перебираем {1,2,3}. P: x＜4. ∀x∈S P(x): истинно; ∃x∈S P(x): истинно. Контрпримера нет."; lineA="Зелёный штрих обозначает истинность."; lineB="Розовая рамка — контрпример.";
}
if(mode == 1){
addNode(g,"h0",[-1.225,3.75],"x"); addNode(g,"h1",[1.225,3.75],"P(x)"); addNode(g,"r0c0",[-1.225,2.6],"0"); addNode(g,"r0c1",[1.225,2.6],"0"); addNode(g,"r1c0",[-1.225,1.32],"1"); addNode(g,"r1c1",[1.225,1.32],"1"); addNode(g,"r2c0",[-1.225,0.040000000000000036],"2"); addNode(g,"r2c1",[1.225,0.040000000000000036],"1"); addNode(g,"r3c0",[-1.225,-1.2399999999999998],"3"); addNode(g,"r3c1",[1.225,-1.2399999999999998],"1"); addNode(overlay,"cell1c1x0",[0.9750000000000001,1],""); addNode(overlay,"cell1c1x1",[1.475,1],""); addEdge(overlay,"cell1c1x0","cell1c1x1",1,"#16a34a"); addNode(overlay,"cell2c1x0",[0.9750000000000001,-0.27999999999999997],""); addNode(overlay,"cell2c1x1",[1.475,-0.27999999999999997],""); addEdge(overlay,"cell2c1x0","cell2c1x1",1,"#16a34a"); addNode(overlay,"cell3c1x0",[0.9750000000000001,-1.5599999999999998],""); addNode(overlay,"cell3c1x1",[1.475,-1.5599999999999998],""); addEdge(overlay,"cell3c1x0","cell3c1x1",1,"#16a34a"); addNode(overlay,"bad0x0",[-1.705,2.14],""); addNode(overlay,"bad0x1",[1.705,2.14],""); addNode(overlay,"bad0x2",[1.705,3.06],""); addNode(overlay,"bad0x3",[-1.705,3.06],""); addNode(overlay,"bad0x4",[-1.705,2.14],""); addEdge(overlay,"bad0x0","bad0x1",1,"#be123c"); addEdge(overlay,"bad0x1","bad0x2",1,"#be123c"); addEdge(overlay,"bad0x2","bad0x3",1,"#be123c"); addEdge(overlay,"bad0x3","bad0x4",1,"#be123c");
info="Перебираем {0,1,2,3}. P: x>0. ∀x∈S P(x): ложно; ∃x∈S P(x): истинно. Контрпример: x=0."; lineA="Зелёный штрих обозначает истинность."; lineB="Розовая рамка — контрпример.";
}
if(mode == 2){
addNode(g,"h0",[-1.225,3.75],"x"); addNode(g,"h1",[1.225,3.75],"P(x)"); addNode(g,"none",[0,1.3],"Нет элементов");
info="Перебираем ∅. P: x>0. ∀x∈S P(x): истинно; ∃x∈S P(x): ложно. Контрпримера нет."; lineA="Зелёный штрих обозначает истинность."; lineB="Розовая рамка — контрпример.";
}
if(mode == 3){
addNode(g,"h0",[-1.225,3.75],"x"); addNode(g,"h1",[1.225,3.75],"P(x)"); addNode(g,"r0c0",[-1.225,2.6],"1"); addNode(g,"r0c1",[1.225,2.6],"1"); addNode(g,"r1c0",[-1.225,1.32],"2"); addNode(g,"r1c1",[1.225,1.32],"1"); addNode(g,"r2c0",[-1.225,0.040000000000000036],"3"); addNode(g,"r2c1",[1.225,0.040000000000000036],"1"); addNode(overlay,"cell0c1x0",[0.9750000000000001,2.2800000000000002],""); addNode(overlay,"cell0c1x1",[1.475,2.2800000000000002],""); addEdge(overlay,"cell0c1x0","cell0c1x1",1,"#16a34a"); addNode(overlay,"cell1c1x0",[0.9750000000000001,1],""); addNode(overlay,"cell1c1x1",[1.475,1],""); addEdge(overlay,"cell1c1x0","cell1c1x1",1,"#16a34a"); addNode(overlay,"cell2c1x0",[0.9750000000000001,-0.27999999999999997],""); addNode(overlay,"cell2c1x1",[1.475,-0.27999999999999997],""); addEdge(overlay,"cell2c1x0","cell2c1x1",1,"#16a34a");
info="Перебираем {1,2,3}. P: x>0. ∀x∈S P(x): истинно; ∃x∈S P(x): истинно. Контрпримера нет."; lineA="Зелёный штрих обозначает истинность."; lineB="Розовая рамка — контрпример.";
}
  old=mode;
 }
}
]
