[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Пропорционально: 60 и 40"; action = "mode=0" }
new UI { type = button; label = "Перекос: 90 и 10"; action = "mode=1" }
new UI { type = button; label = "Удвоить перекошенную выборку"; action = "mode=2" }
new UI { type = button; label = "Перекос в другую сторону: 30 и 70"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"V0",[5.4,2.4],"Доля A в выборке"); addNode(g,"V1",[5.4,1.0399999999999998],"Доля B в выборке"); addNode(g,"V2",[5.4,-0.3200000000000003],"Без весов"); addNode(g,"V3",[5.4,-1.6800000000000002],"С весами цели"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[0.5800000000000001,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[-1.2799999999999994,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[-1.2799999999999994,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c"); addNode(overlay,"bar3x0",[-5,-1.6800000000000002],""); addNode(overlay,"bar3x1",[-1.2799999999999998,-1.6800000000000002],""); addEdge(overlay,"bar3x0","bar3x1",1,"#be123c");
info="Из A: 60 (12 с признаком), из B: 40 (28 с признаком). Объём 100. Без весов 40%; с весами цели 40%."; lineA="Цель: 60% группы A и 40% группы B."; lineB="Размер выборки не исправляет отбор.";
}
if(mode == 1){
addNode(g,"V0",[5.4,2.4],"Доля A в выборке"); addNode(g,"V1",[5.4,1.0399999999999998],"Доля B в выборке"); addNode(g,"V2",[5.4,-0.3200000000000003],"Без весов"); addNode(g,"V3",[5.4,-1.6800000000000002],"С весами цели"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[3.370000000000001,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[-4.07,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[-2.675,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c"); addNode(overlay,"bar3x0",[-5,-1.6800000000000002],""); addNode(overlay,"bar3x1",[-1.2799999999999998,-1.6800000000000002],""); addEdge(overlay,"bar3x0","bar3x1",1,"#be123c");
info="Из A: 90 (18 с признаком), из B: 10 (7 с признаком). Объём 100. Без весов 25%; с весами цели 40%."; lineA="Цель: 60% группы A и 40% группы B."; lineB="Размер выборки не исправляет отбор.";
}
if(mode == 2){
addNode(g,"V0",[5.4,2.4],"Доля A в выборке"); addNode(g,"V1",[5.4,1.0399999999999998],"Доля B в выборке"); addNode(g,"V2",[5.4,-0.3200000000000003],"Без весов"); addNode(g,"V3",[5.4,-1.6800000000000002],"С весами цели"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[3.370000000000001,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[-4.07,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[-2.675,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c"); addNode(overlay,"bar3x0",[-5,-1.6800000000000002],""); addNode(overlay,"bar3x1",[-1.2799999999999998,-1.6800000000000002],""); addEdge(overlay,"bar3x0","bar3x1",1,"#be123c");
info="Из A: 180 (36 с признаком), из B: 20 (14 с признаком). Объём 200. Без весов 25%; с весами цели 40%."; lineA="Цель: 60% группы A и 40% группы B."; lineB="Размер выборки не исправляет отбор.";
}
if(mode == 3){
addNode(g,"V0",[5.4,2.4],"Доля A в выборке"); addNode(g,"V1",[5.4,1.0399999999999998],"Доля B в выборке"); addNode(g,"V2",[5.4,-0.3200000000000003],"Без весов"); addNode(g,"V3",[5.4,-1.6800000000000002],"С весами цели"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[-2.21,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[1.5099999999999998,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[0.1150000000000011,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c"); addNode(overlay,"bar3x0",[-5,-1.6800000000000002],""); addNode(overlay,"bar3x1",[-1.2799999999999998,-1.6800000000000002],""); addEdge(overlay,"bar3x0","bar3x1",1,"#be123c");
info="Из A: 30 (6 с признаком), из B: 70 (49 с признаком). Объём 100. Без весов 55%; с весами цели 40%."; lineA="Цель: 60% группы A и 40% группы B."; lineB="Размер выборки не исправляет отбор.";
}
  old=mode;
 }
}
]
