[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Смешанный набор 1, 2, 3"; action = "mode=0" }
new UI { type = button; label = "Оставить только 1 и 3"; action = "mode=1" }
new UI { type = button; label = "Взять только чётные"; action = "mode=2" }
new UI { type = button; label = "Ограничить пустым S"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"h0",[-2.45,3.75],"x"); addNode(g,"h1",[0,3.75],"P(x)"); addNode(g,"h2",[2.45,3.75],"¬P(x)"); addNode(g,"r0c0",[-2.45,2.6],"1"); addNode(g,"r0c1",[0,2.6],"0"); addNode(g,"r0c2",[2.45,2.6],"1"); addNode(g,"r1c0",[-2.45,1.32],"2"); addNode(g,"r1c1",[0,1.32],"1"); addNode(g,"r1c2",[2.45,1.32],"0"); addNode(g,"r2c0",[-2.45,0.040000000000000036],"3"); addNode(g,"r2c1",[0,0.040000000000000036],"0"); addNode(g,"r2c2",[2.45,0.040000000000000036],"1"); addNode(overlay,"cell0c2x0",[2.2,2.2800000000000002],""); addNode(overlay,"cell0c2x1",[2.7,2.2800000000000002],""); addEdge(overlay,"cell0c2x0","cell0c2x1",1,"#16a34a"); addNode(overlay,"cell1c1x0",[-0.25,1],""); addNode(overlay,"cell1c1x1",[0.25,1],""); addEdge(overlay,"cell1c1x0","cell1c1x1",1,"#16a34a"); addNode(overlay,"cell2c2x0",[2.2,-0.27999999999999997],""); addNode(overlay,"cell2c2x1",[2.7,-0.27999999999999997],""); addEdge(overlay,"cell2c2x0","cell2c2x1",1,"#16a34a"); addNode(overlay,"bad0x0",[-2.93,2.14],""); addNode(overlay,"bad0x1",[2.93,2.14],""); addNode(overlay,"bad0x2",[2.93,3.06],""); addNode(overlay,"bad0x3",[-2.93,3.06],""); addNode(overlay,"bad0x4",[-2.93,2.14],""); addEdge(overlay,"bad0x0","bad0x1",1,"#be123c"); addEdge(overlay,"bad0x1","bad0x2",1,"#be123c"); addEdge(overlay,"bad0x2","bad0x3",1,"#be123c"); addEdge(overlay,"bad0x3","bad0x4",1,"#be123c"); addNode(overlay,"bad2x0",[-2.93,-0.42],""); addNode(overlay,"bad2x1",[2.93,-0.42],""); addNode(overlay,"bad2x2",[2.93,0.5],""); addNode(overlay,"bad2x3",[-2.93,0.5],""); addNode(overlay,"bad2x4",[-2.93,-0.42],""); addEdge(overlay,"bad2x0","bad2x1",1,"#be123c"); addEdge(overlay,"bad2x1","bad2x2",1,"#be123c"); addEdge(overlay,"bad2x2","bad2x3",1,"#be123c"); addEdge(overlay,"bad2x3","bad2x4",1,"#be123c");
info="S={1,2,3}, P(x): x чётно. ¬∀x∈S P(x): истинно. ∃x∈S ¬P(x): истинно. ∀x∈S ¬P(x): ложно."; lineA="Зелёный штрих обозначает истинность."; lineB="Розовые строки опровергают «все P».";
}
if(mode == 1){
addNode(g,"h0",[-2.45,3.75],"x"); addNode(g,"h1",[0,3.75],"P(x)"); addNode(g,"h2",[2.45,3.75],"¬P(x)"); addNode(g,"r0c0",[-2.45,2.6],"1"); addNode(g,"r0c1",[0,2.6],"0"); addNode(g,"r0c2",[2.45,2.6],"1"); addNode(g,"r1c0",[-2.45,1.32],"3"); addNode(g,"r1c1",[0,1.32],"0"); addNode(g,"r1c2",[2.45,1.32],"1"); addNode(overlay,"cell0c2x0",[2.2,2.2800000000000002],""); addNode(overlay,"cell0c2x1",[2.7,2.2800000000000002],""); addEdge(overlay,"cell0c2x0","cell0c2x1",1,"#16a34a"); addNode(overlay,"cell1c2x0",[2.2,1],""); addNode(overlay,"cell1c2x1",[2.7,1],""); addEdge(overlay,"cell1c2x0","cell1c2x1",1,"#16a34a"); addNode(overlay,"bad0x0",[-2.93,2.14],""); addNode(overlay,"bad0x1",[2.93,2.14],""); addNode(overlay,"bad0x2",[2.93,3.06],""); addNode(overlay,"bad0x3",[-2.93,3.06],""); addNode(overlay,"bad0x4",[-2.93,2.14],""); addEdge(overlay,"bad0x0","bad0x1",1,"#be123c"); addEdge(overlay,"bad0x1","bad0x2",1,"#be123c"); addEdge(overlay,"bad0x2","bad0x3",1,"#be123c"); addEdge(overlay,"bad0x3","bad0x4",1,"#be123c"); addNode(overlay,"bad1x0",[-2.93,0.8600000000000001],""); addNode(overlay,"bad1x1",[2.93,0.8600000000000001],""); addNode(overlay,"bad1x2",[2.93,1.78],""); addNode(overlay,"bad1x3",[-2.93,1.78],""); addNode(overlay,"bad1x4",[-2.93,0.8600000000000001],""); addEdge(overlay,"bad1x0","bad1x1",1,"#be123c"); addEdge(overlay,"bad1x1","bad1x2",1,"#be123c"); addEdge(overlay,"bad1x2","bad1x3",1,"#be123c"); addEdge(overlay,"bad1x3","bad1x4",1,"#be123c");
info="S={1,3}, P(x): x чётно. ¬∀x∈S P(x): истинно. ∃x∈S ¬P(x): истинно. ∀x∈S ¬P(x): истинно."; lineA="Зелёный штрих обозначает истинность."; lineB="Розовые строки опровергают «все P».";
}
if(mode == 2){
addNode(g,"h0",[-2.45,3.75],"x"); addNode(g,"h1",[0,3.75],"P(x)"); addNode(g,"h2",[2.45,3.75],"¬P(x)"); addNode(g,"r0c0",[-2.45,2.6],"2"); addNode(g,"r0c1",[0,2.6],"1"); addNode(g,"r0c2",[2.45,2.6],"0"); addNode(g,"r1c0",[-2.45,1.32],"4"); addNode(g,"r1c1",[0,1.32],"1"); addNode(g,"r1c2",[2.45,1.32],"0"); addNode(overlay,"cell0c1x0",[-0.25,2.2800000000000002],""); addNode(overlay,"cell0c1x1",[0.25,2.2800000000000002],""); addEdge(overlay,"cell0c1x0","cell0c1x1",1,"#16a34a"); addNode(overlay,"cell1c1x0",[-0.25,1],""); addNode(overlay,"cell1c1x1",[0.25,1],""); addEdge(overlay,"cell1c1x0","cell1c1x1",1,"#16a34a");
info="S={2,4}, P(x): x чётно. ¬∀x∈S P(x): ложно. ∃x∈S ¬P(x): ложно. ∀x∈S ¬P(x): ложно."; lineA="Зелёный штрих обозначает истинность."; lineB="Нет строки, которая опровергает «все P».";
}
if(mode == 3){
addNode(g,"h0",[-2.45,3.75],"x"); addNode(g,"h1",[0,3.75],"P(x)"); addNode(g,"h2",[2.45,3.75],"¬P(x)"); addNode(g,"none",[0,1.3],"Нет элементов");
info="S=∅, P(x): x чётно. ¬∀x∈S P(x): ложно. ∃x∈S ¬P(x): ложно. ∀x∈S ¬P(x): истинно."; lineA="Зелёный штрих обозначает истинность."; lineB="Нет строки, которая опровергает «все P».";
}
  old=mode;
 }
}
]
