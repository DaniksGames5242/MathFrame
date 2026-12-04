[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Учитывать весь курс"; action = "mode=0" }
new UI { type = button; label = "Только группа B"; action = "mode=1" }
new UI { type = button; label = "Группы A и C"; action = "mode=2" }
new UI { type = button; label = "Группы A и B"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"V0",[5.4,2.4],"Размер цели"); addNode(g,"V1",[5.4,1.0399999999999998],"Число с признаком"); addNode(g,"V2",[5.4,-0.3200000000000003],"Доля в цели"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[4.300000000000001,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[-0.9699999999999998,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[-0.9699999999999998,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c");
info="Целевая совокупность: A, B, C. Всего 120; с признаком 52. Доля 13/30 = 43,33%."; lineA="При смене цели пересчитываем знаменатель."; lineB="Первые два отрезка масштабированы по 120.";
}
if(mode == 1){
addNode(g,"V0",[5.4,2.4],"Размер цели"); addNode(g,"V1",[5.4,1.0399999999999998],"Число с признаком"); addNode(g,"V2",[5.4,-0.3200000000000003],"Доля в цели"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[-1.9,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[-2.8299999999999996,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[1.5099999999999998,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c");
info="Целевая совокупность: B. Всего 40; с признаком 28. Доля 7/10 = 70%."; lineA="При смене цели пересчитываем знаменатель."; lineB="Первые два отрезка масштабированы по 120.";
}
if(mode == 2){
addNode(g,"V0",[5.4,2.4],"Размер цели"); addNode(g,"V1",[5.4,1.0399999999999998],"Число с признаком"); addNode(g,"V2",[5.4,-0.3200000000000003],"Доля в цели"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[1.2000000000000002,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[-3.1399999999999997,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[-2.21,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c");
info="Целевая совокупность: A, C. Всего 80; с признаком 24. Доля 3/10 = 30%."; lineA="При смене цели пересчитываем знаменатель."; lineB="Первые два отрезка масштабированы по 120.";
}
if(mode == 3){
addNode(g,"V0",[5.4,2.4],"Размер цели"); addNode(g,"V1",[5.4,1.0399999999999998],"Число с признаком"); addNode(g,"V2",[5.4,-0.3200000000000003],"Доля в цели"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[2.750000000000001,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[-1.9,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[-1.2799999999999994,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c");
info="Целевая совокупность: A, B. Всего 100; с признаком 40. Доля 2/5 = 40%."; lineA="При смене цели пересчитываем знаменатель."; lineB="Первые два отрезка масштабированы по 120.";
}
  old=mode;
 }
}
]
