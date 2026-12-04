[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Машина A выпускает 10%"; action = "mode=0" }
new UI { type = button; label = "Увеличить долю A до 50%"; action = "mode=1" }
new UI { type = button; label = "Увеличить долю A до 80%"; action = "mode=2" }
new UI { type = button; label = "Снизить долю A до 20%"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"V0",[5.4,2.4],"P(A)"); addNode(g,"V1",[5.4,1.0399999999999998],"P(A | метка)"); addNode(g,"V2",[5.4,-0.3200000000000003],"P(B | метка)"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[-4.07,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[-2.138461538461538,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[1.4384615384615387,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c");
info="Априори P(A)=10%. От A с меткой: 80, от B с меткой: 180 из 1000 всего. P(A | метка)=4/13 = 30,77%."; lineA="Сравниваем доли до и после наблюдения."; lineB="Вероятность метки на A не меняется.";
}
if(mode == 1){
addNode(g,"V0",[5.4,2.4],"P(A)"); addNode(g,"V1",[5.4,1.0399999999999998],"P(A | метка)"); addNode(g,"V2",[5.4,-0.3200000000000003],"P(B | метка)"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[-0.34999999999999964,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[2.4400000000000013,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[-3.1400000000000006,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c");
info="Априори P(A)=50%. От A с меткой: 400, от B с меткой: 100 из 1000 всего. P(A | метка)=4/5 = 80%."; lineA="Сравниваем доли до и после наблюдения."; lineB="Вероятность метки на A не меняется.";
}
if(mode == 2){
addNode(g,"V0",[5.4,2.4],"P(A)"); addNode(g,"V1",[5.4,1.0399999999999998],"P(A | метка)"); addNode(g,"V2",[5.4,-0.3200000000000003],"P(B | метка)"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[2.4400000000000013,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[3.752941176470589,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[-4.452941176470588,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c");
info="Априори P(A)=80%. От A с меткой: 640, от B с меткой: 40 из 1000 всего. P(A | метка)=16/17 = 94,12%."; lineA="Сравниваем доли до и после наблюдения."; lineB="Вероятность метки на A не меняется.";
}
if(mode == 3){
addNode(g,"V0",[5.4,2.4],"P(A)"); addNode(g,"V1",[5.4,1.0399999999999998],"P(A | метка)"); addNode(g,"V2",[5.4,-0.3200000000000003],"P(B | метка)"); addNode(overlay,"bar0x0",[-5,2.4],""); addNode(overlay,"bar0x1",[-3.1399999999999997,2.4],""); addEdge(overlay,"bar0x0","bar0x1",1,"#2563eb"); addNode(overlay,"bar1x0",[-5,1.0399999999999998],""); addNode(overlay,"bar1x1",[-0.34999999999999964,1.0399999999999998],""); addEdge(overlay,"bar1x0","bar1x1",1,"#16a34a"); addNode(overlay,"bar2x0",[-5,-0.3200000000000003],""); addNode(overlay,"bar2x1",[-0.34999999999999964,-0.3200000000000003],""); addEdge(overlay,"bar2x0","bar2x1",1,"#ea580c");
info="Априори P(A)=20%. От A с меткой: 160, от B с меткой: 160 из 1000 всего. P(A | метка)=1/2 = 50%."; lineA="Сравниваем доли до и после наблюдения."; lineB="Вероятность метки на A не меняется.";
}
  old=mode;
 }
}
]
