[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Четырёхугольник"; action = "mode=0" }
new UI { type = button; label = "Добавить диагональ AC"; action = "mode=1" }
new UI { type = button; label = "Открыть цикл: убрать DA"; action = "mode=2" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.4,1.8],"A1"); addNode(g,"B",[3.8,1.8],"B2"); addNode(g,"C",[3.8,-1.7],"C1"); addNode(g,"D",[-4.4,-1.7],"D2"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b"); addEdge(g,"D","A",1,"#64748b");
info="Граф двудольный. Части: A, C | B, D. Каждое ребро соединяет разные части."; lineA="Две части: A, C | B, D"; lineB="Двудольность не зависит от формы рисунка";
}
if(mode == 1){
addNode(g,"A",[-4.4,1.8],"A1"); addNode(g,"B",[3.8,1.8],"B2"); addNode(g,"C",[3.8,-1.7],"C2"); addNode(g,"D",[-4.4,-1.7],"D2"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#be123c"); addEdge(g,"C","D",1,"#be123c"); addEdge(g,"D","A",1,"#64748b"); addEdge(g,"A","C",1,"#64748b");
info="Граф не двудольный: есть нечётный цикл A → B → C → A. Рёбра одного цвета на концах: BC, CD."; lineA="Бордовый: конфликт двух цветов"; lineB="Двудольность не зависит от формы рисунка";
}
if(mode == 2){
addNode(g,"A",[-4.4,1.8],"A1"); addNode(g,"B",[3.8,1.8],"B2"); addNode(g,"C",[3.8,-1.7],"C1"); addNode(g,"D",[-4.4,-1.7],"D2"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"B","C",1,"#64748b"); addEdge(g,"C","D",1,"#64748b");
info="Граф двудольный. Части: A, C | B, D. Каждое ребро соединяет разные части. Теперь рёбер 3."; lineA="Две части: A, C | B, D"; lineB="Двудольность не зависит от формы рисунка";
}
  old=mode;
 }
}
]
