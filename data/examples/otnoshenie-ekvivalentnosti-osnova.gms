[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Каждый в своём классе"; action = "mode=0" }
new UI { type = button; label = "Объединить A и B"; action = "mode=1" }
new UI { type = button; label = "Связать B и C только напрямую"; action = "mode=2" }
new UI { type = button; label = "Досвязать A и C"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"row0",[-5.7,2.5],"A"); addNode(g,"col0",[-2.7,3.7],"A"); addNode(g,"row1",[-5.7,0.75],"B"); addNode(g,"col1",[0,3.7],"B"); addNode(g,"row2",[-5.7,-1],"C"); addNode(g,"col2",[2.7,3.7],"C"); addNode(overlay,"cellAAx0",[-2.93,2.5],""); addNode(overlay,"cellAAx1",[-2.47,2.5],""); addEdge(overlay,"cellAAx0","cellAAx1",1,"#16a34a"); addNode(overlay,"cellBBx0",[-0.23,0.75],""); addNode(overlay,"cellBBx1",[0.23,0.75],""); addEdge(overlay,"cellBBx0","cellBBx1",1,"#16a34a"); addNode(overlay,"cellCCx0",[2.47,-1],""); addNode(overlay,"cellCCx1",[2.93,-1],""); addEdge(overlay,"cellCCx0","cellCCx1",1,"#16a34a");
info="Рефлексивность: да; симметрия: да; транзитивность: да. Это эквивалентность; классов 3."; lineA="Зелёный штрих — пара присутствует."; lineB="Три свойства проверяются независимо.";
}
if(mode == 1){
addNode(g,"row0",[-5.7,2.5],"A"); addNode(g,"col0",[-2.7,3.7],"A"); addNode(g,"row1",[-5.7,0.75],"B"); addNode(g,"col1",[0,3.7],"B"); addNode(g,"row2",[-5.7,-1],"C"); addNode(g,"col2",[2.7,3.7],"C"); addNode(overlay,"cellAAx0",[-2.93,2.5],""); addNode(overlay,"cellAAx1",[-2.47,2.5],""); addEdge(overlay,"cellAAx0","cellAAx1",1,"#16a34a"); addNode(overlay,"cellABx0",[-0.23,2.5],""); addNode(overlay,"cellABx1",[0.23,2.5],""); addEdge(overlay,"cellABx0","cellABx1",1,"#16a34a"); addNode(overlay,"cellBAx0",[-2.93,0.75],""); addNode(overlay,"cellBAx1",[-2.47,0.75],""); addEdge(overlay,"cellBAx0","cellBAx1",1,"#16a34a"); addNode(overlay,"cellBBx0",[-0.23,0.75],""); addNode(overlay,"cellBBx1",[0.23,0.75],""); addEdge(overlay,"cellBBx0","cellBBx1",1,"#16a34a"); addNode(overlay,"cellCCx0",[2.47,-1],""); addNode(overlay,"cellCCx1",[2.93,-1],""); addEdge(overlay,"cellCCx0","cellCCx1",1,"#16a34a");
info="Рефлексивность: да; симметрия: да; транзитивность: да. Это эквивалентность; классов 2."; lineA="Зелёный штрих — пара присутствует."; lineB="Три свойства проверяются независимо.";
}
if(mode == 2){
addNode(g,"row0",[-5.7,2.5],"A"); addNode(g,"col0",[-2.7,3.7],"A"); addNode(g,"row1",[-5.7,0.75],"B"); addNode(g,"col1",[0,3.7],"B"); addNode(g,"row2",[-5.7,-1],"C"); addNode(g,"col2",[2.7,3.7],"C"); addNode(overlay,"cellAAx0",[-2.93,2.5],""); addNode(overlay,"cellAAx1",[-2.47,2.5],""); addEdge(overlay,"cellAAx0","cellAAx1",1,"#16a34a"); addNode(overlay,"cellABx0",[-0.23,2.5],""); addNode(overlay,"cellABx1",[0.23,2.5],""); addEdge(overlay,"cellABx0","cellABx1",1,"#16a34a"); addNode(overlay,"boxACx0",[2.2800000000000002,2.16],""); addNode(overlay,"boxACx1",[3.12,2.16],""); addNode(overlay,"boxACx2",[3.12,2.84],""); addNode(overlay,"boxACx3",[2.2800000000000002,2.84],""); addNode(overlay,"boxACx4",[2.2800000000000002,2.16],""); addEdge(overlay,"boxACx0","boxACx1",1,"#be123c"); addEdge(overlay,"boxACx1","boxACx2",1,"#be123c"); addEdge(overlay,"boxACx2","boxACx3",1,"#be123c"); addEdge(overlay,"boxACx3","boxACx4",1,"#be123c"); addNode(overlay,"cellBAx0",[-2.93,0.75],""); addNode(overlay,"cellBAx1",[-2.47,0.75],""); addEdge(overlay,"cellBAx0","cellBAx1",1,"#16a34a"); addNode(overlay,"cellBBx0",[-0.23,0.75],""); addNode(overlay,"cellBBx1",[0.23,0.75],""); addEdge(overlay,"cellBBx0","cellBBx1",1,"#16a34a"); addNode(overlay,"cellBCx0",[2.47,0.75],""); addNode(overlay,"cellBCx1",[2.93,0.75],""); addEdge(overlay,"cellBCx0","cellBCx1",1,"#16a34a"); addNode(overlay,"boxCAx0",[-3.12,-1.34],""); addNode(overlay,"boxCAx1",[-2.2800000000000002,-1.34],""); addNode(overlay,"boxCAx2",[-2.2800000000000002,-0.6599999999999999],""); addNode(overlay,"boxCAx3",[-3.12,-0.6599999999999999],""); addNode(overlay,"boxCAx4",[-3.12,-1.34],""); addEdge(overlay,"boxCAx0","boxCAx1",1,"#be123c"); addEdge(overlay,"boxCAx1","boxCAx2",1,"#be123c"); addEdge(overlay,"boxCAx2","boxCAx3",1,"#be123c"); addEdge(overlay,"boxCAx3","boxCAx4",1,"#be123c"); addNode(overlay,"cellCBx0",[-0.23,-1],""); addNode(overlay,"cellCBx1",[0.23,-1],""); addEdge(overlay,"cellCBx0","cellCBx1",1,"#16a34a"); addNode(overlay,"cellCCx0",[2.47,-1],""); addNode(overlay,"cellCCx1",[2.93,-1],""); addEdge(overlay,"cellCCx0","cellCCx1",1,"#16a34a");
info="Рефлексивность: да; симметрия: да; транзитивность: нет. Это не эквивалентность."; lineA="Зелёный штрих — пара присутствует."; lineB="Три свойства проверяются независимо.";
}
if(mode == 3){
addNode(g,"row0",[-5.7,2.5],"A"); addNode(g,"col0",[-2.7,3.7],"A"); addNode(g,"row1",[-5.7,0.75],"B"); addNode(g,"col1",[0,3.7],"B"); addNode(g,"row2",[-5.7,-1],"C"); addNode(g,"col2",[2.7,3.7],"C"); addNode(overlay,"cellAAx0",[-2.93,2.5],""); addNode(overlay,"cellAAx1",[-2.47,2.5],""); addEdge(overlay,"cellAAx0","cellAAx1",1,"#16a34a"); addNode(overlay,"cellABx0",[-0.23,2.5],""); addNode(overlay,"cellABx1",[0.23,2.5],""); addEdge(overlay,"cellABx0","cellABx1",1,"#16a34a"); addNode(overlay,"cellACx0",[2.47,2.5],""); addNode(overlay,"cellACx1",[2.93,2.5],""); addEdge(overlay,"cellACx0","cellACx1",1,"#16a34a"); addNode(overlay,"cellBAx0",[-2.93,0.75],""); addNode(overlay,"cellBAx1",[-2.47,0.75],""); addEdge(overlay,"cellBAx0","cellBAx1",1,"#16a34a"); addNode(overlay,"cellBBx0",[-0.23,0.75],""); addNode(overlay,"cellBBx1",[0.23,0.75],""); addEdge(overlay,"cellBBx0","cellBBx1",1,"#16a34a"); addNode(overlay,"cellBCx0",[2.47,0.75],""); addNode(overlay,"cellBCx1",[2.93,0.75],""); addEdge(overlay,"cellBCx0","cellBCx1",1,"#16a34a"); addNode(overlay,"cellCAx0",[-2.93,-1],""); addNode(overlay,"cellCAx1",[-2.47,-1],""); addEdge(overlay,"cellCAx0","cellCAx1",1,"#16a34a"); addNode(overlay,"cellCBx0",[-0.23,-1],""); addNode(overlay,"cellCBx1",[0.23,-1],""); addEdge(overlay,"cellCBx0","cellCBx1",1,"#16a34a"); addNode(overlay,"cellCCx0",[2.47,-1],""); addNode(overlay,"cellCCx1",[2.93,-1],""); addEdge(overlay,"cellCCx0","cellCCx1",1,"#16a34a");
info="Рефлексивность: да; симметрия: да; транзитивность: да. Это эквивалентность; классов 1."; lineA="Зелёный штрих — пара присутствует."; lineB="Три свойства проверяются независимо.";
}
  old=mode;
 }
}
]
