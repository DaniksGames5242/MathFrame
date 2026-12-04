[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Квадратичная потеря"; action = "mode=0" }
new UI { type = button; label = "Абсолютная потеря"; action = "mode=1" }
new UI { type = button; label = "Потеря 0–1"; action = "mode=2" }
new UI { type = button; label = "Перенести массу на 4"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4,-2],"0"); addNode(g,"B",[-2,-2],"1"); addNode(g,"D",[4,-2],"4"); addNode(overlay,"mass0x0",[-4,-2],""); addNode(overlay,"mass0x1",[-4,0],""); addEdge(overlay,"mass0x0","mass0x1",1,"#2563eb"); addNode(overlay,"mass1x0",[-2,-2],""); addNode(overlay,"mass1x1",[-2,-0.5],""); addEdge(overlay,"mass1x0","mass1x1",1,"#2563eb"); addNode(overlay,"mass2x0",[4,-2],""); addNode(overlay,"mass2x1",[4,-0.5],""); addEdge(overlay,"mass2x0","mass2x1",1,"#2563eb"); addNode(overlay,"action0",[-1,-2.5],""); addNode(overlay,"action1",[-1,-1.7],""); addEdge(overlay,"action0","action1",1,"#16a34a");
info="Потери: Квадратичная. Веса для 0, 1, 4: 4, 3, 3. Байесовское действие 1,5. Среднее 1,5, медиана 1, мода 0."; lineA="Синие столбики — апостериорные массы."; lineB="Зелёная отметка — выбранное действие.";
}
if(mode == 1){
addNode(g,"A",[-4,-2],"0"); addNode(g,"B",[-2,-2],"1"); addNode(g,"D",[4,-2],"4"); addNode(overlay,"mass0x0",[-4,-2],""); addNode(overlay,"mass0x1",[-4,0],""); addEdge(overlay,"mass0x0","mass0x1",1,"#2563eb"); addNode(overlay,"mass1x0",[-2,-2],""); addNode(overlay,"mass1x1",[-2,-0.5],""); addEdge(overlay,"mass1x0","mass1x1",1,"#2563eb"); addNode(overlay,"mass2x0",[4,-2],""); addNode(overlay,"mass2x1",[4,-0.5],""); addEdge(overlay,"mass2x0","mass2x1",1,"#2563eb"); addNode(overlay,"action0",[-2,-2.5],""); addNode(overlay,"action1",[-2,-1.7],""); addEdge(overlay,"action0","action1",1,"#16a34a");
info="Потери: Абсолютная. Веса для 0, 1, 4: 4, 3, 3. Байесовское действие 1. Среднее 1,5, медиана 1, мода 0."; lineA="Синие столбики — апостериорные массы."; lineB="Зелёная отметка — выбранное действие.";
}
if(mode == 2){
addNode(g,"A",[-4,-2],"0"); addNode(g,"B",[-2,-2],"1"); addNode(g,"D",[4,-2],"4"); addNode(overlay,"mass0x0",[-4,-2],""); addNode(overlay,"mass0x1",[-4,0],""); addEdge(overlay,"mass0x0","mass0x1",1,"#2563eb"); addNode(overlay,"mass1x0",[-2,-2],""); addNode(overlay,"mass1x1",[-2,-0.5],""); addEdge(overlay,"mass1x0","mass1x1",1,"#2563eb"); addNode(overlay,"mass2x0",[4,-2],""); addNode(overlay,"mass2x1",[4,-0.5],""); addEdge(overlay,"mass2x0","mass2x1",1,"#2563eb"); addNode(overlay,"action0",[-4,-2.5],""); addNode(overlay,"action1",[-4,-1.7],""); addEdge(overlay,"action0","action1",1,"#16a34a");
info="Потери: 0–1. Веса для 0, 1, 4: 4, 3, 3. Байесовское действие 0. Среднее 1,5, медиана 1, мода 0."; lineA="Синие столбики — апостериорные массы."; lineB="Зелёная отметка — выбранное действие.";
}
if(mode == 3){
addNode(g,"A",[-4,-2],"0"); addNode(g,"B",[-2,-2],"1"); addNode(g,"D",[4,-2],"4"); addNode(overlay,"mass0x0",[-4,-2],""); addNode(overlay,"mass0x1",[-4,-1],""); addEdge(overlay,"mass0x0","mass0x1",1,"#2563eb"); addNode(overlay,"mass1x0",[-2,-2],""); addNode(overlay,"mass1x1",[-2,-1],""); addEdge(overlay,"mass1x0","mass1x1",1,"#2563eb"); addNode(overlay,"mass2x0",[4,-2],""); addNode(overlay,"mass2x1",[4,1],""); addEdge(overlay,"mass2x0","mass2x1",1,"#2563eb"); addNode(overlay,"action0",[4,-2.5],""); addNode(overlay,"action1",[4,-1.7],""); addEdge(overlay,"action0","action1",1,"#16a34a");
info="Потери: 0–1. Веса для 0, 1, 4: 2, 2, 6. Байесовское действие 4. Среднее 2,6, медиана 4, мода 4."; lineA="Синие столбики — апостериорные массы."; lineB="Зелёная отметка — выбранное действие.";
}
  old=mode;
 }
}
]
