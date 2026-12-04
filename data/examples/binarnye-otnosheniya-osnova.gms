[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Провернуть указатель на (A,A)"; action = "mode=0" }
new UI { type = button; label = "Выделить (B,C)"; action = "mode=1" }
new UI { type = button; label = "Поменять пару: (C,B)"; action = "mode=2" }
new UI { type = button; label = "Взять обратное отношение"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"row0",[-5.7,2.5],"A"); addNode(g,"col0",[-2.7,3.7],"A"); addNode(g,"row1",[-5.7,0.75],"B"); addNode(g,"col1",[0,3.7],"B"); addNode(g,"row2",[-5.7,-1],"C"); addNode(g,"col2",[2.7,3.7],"C"); addNode(overlay,"boxAAx0",[-3.12,2.16],""); addNode(overlay,"boxAAx1",[-2.2800000000000002,2.16],""); addNode(overlay,"boxAAx2",[-2.2800000000000002,2.84],""); addNode(overlay,"boxAAx3",[-3.12,2.84],""); addNode(overlay,"boxAAx4",[-3.12,2.16],""); addEdge(overlay,"boxAAx0","boxAAx1",1,"#be123c"); addEdge(overlay,"boxAAx1","boxAAx2",1,"#be123c"); addEdge(overlay,"boxAAx2","boxAAx3",1,"#be123c"); addEdge(overlay,"boxAAx3","boxAAx4",1,"#be123c"); addNode(overlay,"cellABx0",[-0.23,2.5],""); addNode(overlay,"cellABx1",[0.23,2.5],""); addEdge(overlay,"cellABx0","cellABx1",1,"#16a34a"); addNode(overlay,"cellACx0",[2.47,2.5],""); addNode(overlay,"cellACx1",[2.93,2.5],""); addEdge(overlay,"cellACx0","cellACx1",1,"#16a34a"); addNode(overlay,"cellBCx0",[2.47,0.75],""); addNode(overlay,"cellBCx1",[2.93,0.75],""); addEdge(overlay,"cellBCx0","cellBCx1",1,"#16a34a");
info="Пара (A,A) не входит в отношение. Всего пар: 3."; lineA="Зелёный штрих — пара присутствует."; lineB="Строка — первая координата пары.";
}
if(mode == 1){
addNode(g,"row0",[-5.7,2.5],"A"); addNode(g,"col0",[-2.7,3.7],"A"); addNode(g,"row1",[-5.7,0.75],"B"); addNode(g,"col1",[0,3.7],"B"); addNode(g,"row2",[-5.7,-1],"C"); addNode(g,"col2",[2.7,3.7],"C"); addNode(overlay,"cellABx0",[-0.23,2.5],""); addNode(overlay,"cellABx1",[0.23,2.5],""); addEdge(overlay,"cellABx0","cellABx1",1,"#16a34a"); addNode(overlay,"cellACx0",[2.47,2.5],""); addNode(overlay,"cellACx1",[2.93,2.5],""); addEdge(overlay,"cellACx0","cellACx1",1,"#16a34a"); addNode(overlay,"boxBCx0",[2.2800000000000002,0.41],""); addNode(overlay,"boxBCx1",[3.12,0.41],""); addNode(overlay,"boxBCx2",[3.12,1.09],""); addNode(overlay,"boxBCx3",[2.2800000000000002,1.09],""); addNode(overlay,"boxBCx4",[2.2800000000000002,0.41],""); addEdge(overlay,"boxBCx0","boxBCx1",1,"#ea580c"); addEdge(overlay,"boxBCx1","boxBCx2",1,"#ea580c"); addEdge(overlay,"boxBCx2","boxBCx3",1,"#ea580c"); addEdge(overlay,"boxBCx3","boxBCx4",1,"#ea580c"); addNode(overlay,"cellBCx0",[2.47,0.75],""); addNode(overlay,"cellBCx1",[2.93,0.75],""); addEdge(overlay,"cellBCx0","cellBCx1",1,"#16a34a");
info="Пара (B,C) входит в отношение. Всего пар: 3."; lineA="Зелёный штрих — пара присутствует."; lineB="Строка — первая координата пары.";
}
if(mode == 2){
addNode(g,"row0",[-5.7,2.5],"A"); addNode(g,"col0",[-2.7,3.7],"A"); addNode(g,"row1",[-5.7,0.75],"B"); addNode(g,"col1",[0,3.7],"B"); addNode(g,"row2",[-5.7,-1],"C"); addNode(g,"col2",[2.7,3.7],"C"); addNode(overlay,"cellABx0",[-0.23,2.5],""); addNode(overlay,"cellABx1",[0.23,2.5],""); addEdge(overlay,"cellABx0","cellABx1",1,"#16a34a"); addNode(overlay,"cellACx0",[2.47,2.5],""); addNode(overlay,"cellACx1",[2.93,2.5],""); addEdge(overlay,"cellACx0","cellACx1",1,"#16a34a"); addNode(overlay,"cellBCx0",[2.47,0.75],""); addNode(overlay,"cellBCx1",[2.93,0.75],""); addEdge(overlay,"cellBCx0","cellBCx1",1,"#16a34a"); addNode(overlay,"boxCBx0",[-0.42,-1.34],""); addNode(overlay,"boxCBx1",[0.42,-1.34],""); addNode(overlay,"boxCBx2",[0.42,-0.6599999999999999],""); addNode(overlay,"boxCBx3",[-0.42,-0.6599999999999999],""); addNode(overlay,"boxCBx4",[-0.42,-1.34],""); addEdge(overlay,"boxCBx0","boxCBx1",1,"#be123c"); addEdge(overlay,"boxCBx1","boxCBx2",1,"#be123c"); addEdge(overlay,"boxCBx2","boxCBx3",1,"#be123c"); addEdge(overlay,"boxCBx3","boxCBx4",1,"#be123c");
info="Пара (C,B) не входит в отношение. Всего пар: 3."; lineA="Зелёный штрих — пара присутствует."; lineB="Строка — первая координата пары.";
}
if(mode == 3){
addNode(g,"row0",[-5.7,2.5],"A"); addNode(g,"col0",[-2.7,3.7],"A"); addNode(g,"row1",[-5.7,0.75],"B"); addNode(g,"col1",[0,3.7],"B"); addNode(g,"row2",[-5.7,-1],"C"); addNode(g,"col2",[2.7,3.7],"C"); addNode(overlay,"cellBAx0",[-2.93,0.75],""); addNode(overlay,"cellBAx1",[-2.47,0.75],""); addEdge(overlay,"cellBAx0","cellBAx1",1,"#16a34a"); addNode(overlay,"cellCAx0",[-2.93,-1],""); addNode(overlay,"cellCAx1",[-2.47,-1],""); addEdge(overlay,"cellCAx0","cellCAx1",1,"#16a34a"); addNode(overlay,"boxCBx0",[-0.42,-1.34],""); addNode(overlay,"boxCBx1",[0.42,-1.34],""); addNode(overlay,"boxCBx2",[0.42,-0.6599999999999999],""); addNode(overlay,"boxCBx3",[-0.42,-0.6599999999999999],""); addNode(overlay,"boxCBx4",[-0.42,-1.34],""); addEdge(overlay,"boxCBx0","boxCBx1",1,"#ea580c"); addEdge(overlay,"boxCBx1","boxCBx2",1,"#ea580c"); addEdge(overlay,"boxCBx2","boxCBx3",1,"#ea580c"); addEdge(overlay,"boxCBx3","boxCBx4",1,"#ea580c"); addNode(overlay,"cellCBx0",[-0.23,-1],""); addNode(overlay,"cellCBx1",[0.23,-1],""); addEdge(overlay,"cellCBx0","cellCBx1",1,"#16a34a");
info="Пара (C,B) входит в отношение. Всего пар: 3."; lineA="Зелёный штрих — пара присутствует."; lineB="Строка — первая координата пары.";
}
  old=mode;
 }
}
]
