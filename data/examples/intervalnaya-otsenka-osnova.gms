[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Погрешность не больше 2"; action = "mode=0" }
new UI { type = button; label = "Увеличить второе измерение до 7"; action = "mode=1" }
new UI { type = button; label = "Погрешность не больше 1"; action = "mode=2" }
new UI { type = button; label = "Измерения 4 и 7 при погрешности 1"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-3,1.6],"2"); addNode(g,"B",[1,1.6],"6"); addNode(g,"C",[-1,0.5],"4"); addNode(g,"D",[3,0.5],"8"); addNode(overlay,"first0",[-3,1.6],""); addNode(overlay,"first1",[1,1.6],""); addEdge(overlay,"first0","first1",1,"#2563eb"); addNode(overlay,"second0",[-1,0.5],""); addNode(overlay,"second1",[3,0.5],""); addEdge(overlay,"second0","second1",1,"#ea580c"); addNode(overlay,"overlap0",[-1,-0.7],""); addNode(overlay,"overlap1",[1,-0.7],""); addEdge(overlay,"overlap0","overlap1",1,"#16a34a"); addNode(overlay,"scale0",[-5,-2],""); addNode(overlay,"scale1",[5,-2],""); addEdge(overlay,"scale0","scale1",1,"#64748b");
info="Измерения 4 и 6, погрешность ≤ 2. Интервалы [2;6] и [4;8]. Общая оценка [4;6]."; lineA="Объединяем ограничения пересечением."; lineB="Если пересечение пусто, проверьте модель погрешности.";
}
if(mode == 1){
addNode(g,"A",[-3,1.6],"2"); addNode(g,"B",[1,1.6],"6"); addNode(g,"C",[0,0.5],"5"); addNode(g,"D",[4,0.5],"9"); addNode(overlay,"first0",[-3,1.6],""); addNode(overlay,"first1",[1,1.6],""); addEdge(overlay,"first0","first1",1,"#2563eb"); addNode(overlay,"second0",[0,0.5],""); addNode(overlay,"second1",[4,0.5],""); addEdge(overlay,"second0","second1",1,"#ea580c"); addNode(overlay,"overlap0",[0,-0.7],""); addNode(overlay,"overlap1",[1,-0.7],""); addEdge(overlay,"overlap0","overlap1",1,"#16a34a"); addNode(overlay,"scale0",[-5,-2],""); addNode(overlay,"scale1",[5,-2],""); addEdge(overlay,"scale0","scale1",1,"#64748b");
info="Измерения 4 и 7, погрешность ≤ 2. Интервалы [2;6] и [5;9]. Общая оценка [5;6]."; lineA="Объединяем ограничения пересечением."; lineB="Если пересечение пусто, проверьте модель погрешности.";
}
if(mode == 2){
addNode(g,"A",[-2,1.6],"3"); addNode(g,"B",[0,1.6],"5"); addNode(g,"C",[0,0.5],"5"); addNode(g,"D",[2,0.5],"7"); addNode(overlay,"first0",[-2,1.6],""); addNode(overlay,"first1",[0,1.6],""); addEdge(overlay,"first0","first1",1,"#2563eb"); addNode(overlay,"second0",[0,0.5],""); addNode(overlay,"second1",[2,0.5],""); addEdge(overlay,"second0","second1",1,"#ea580c"); addNode(overlay,"overlapPoint0",[0,-0.85],""); addNode(overlay,"overlapPoint1",[0,-0.55],""); addEdge(overlay,"overlapPoint0","overlapPoint1",1,"#16a34a"); addNode(overlay,"scale0",[-5,-2],""); addNode(overlay,"scale1",[5,-2],""); addEdge(overlay,"scale0","scale1",1,"#64748b");
info="Измерения 4 и 6, погрешность ≤ 1. Интервалы [3;5] и [5;7]. Общая оценка [5;5]."; lineA="Объединяем ограничения пересечением."; lineB="Если пересечение пусто, проверьте модель погрешности.";
}
if(mode == 3){
addNode(g,"A",[-2,1.6],"3"); addNode(g,"B",[0,1.6],"5"); addNode(g,"C",[1,0.5],"6"); addNode(g,"D",[3,0.5],"8"); addNode(overlay,"first0",[-2,1.6],""); addNode(overlay,"first1",[0,1.6],""); addEdge(overlay,"first0","first1",1,"#2563eb"); addNode(overlay,"second0",[1,0.5],""); addNode(overlay,"second1",[3,0.5],""); addEdge(overlay,"second0","second1",1,"#ea580c"); addNode(overlay,"scale0",[-5,-2],""); addNode(overlay,"scale1",[5,-2],""); addEdge(overlay,"scale0","scale1",1,"#64748b");
info="Измерения 4 и 7, погрешность ≤ 1. Интервалы [3;5] и [6;8]. Пересечение пусто: границы не согласуются с данными."; lineA="Объединяем ограничения пересечением."; lineB="Если пересечение пусто, проверьте модель погрешности.";
}
  old=mode;
 }
}
]
