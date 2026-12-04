[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Ошибка 0, полуширина 1"; action = "mode=0" }
new UI { type = button; label = "Ошибка +2, полуширина 1"; action = "mode=1" }
new UI { type = button; label = "Ошибка +2, полуширина 2"; action = "mode=2" }
new UI { type = button; label = "Ошибка −1, полуширина 1"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-1,0.8],"4"); addNode(g,"B",[1,0.8],"6"); addNode(g,"X",[0,-0.8],"X=5"); addNode(g,"T",[0,1.9],"θ"); addNode(overlay,"scale0",[-5,-0.8],""); addNode(overlay,"scale1",[5,-0.8],""); addEdge(overlay,"scale0","scale1",1,"#64748b"); addNode(overlay,"truth0",[0,-2],""); addNode(overlay,"truth1",[0,2],""); addEdge(overlay,"truth0","truth1",1,"#ea580c"); addNode(overlay,"draw0",[-1,0.8],""); addNode(overlay,"draw1",[1,0.8],""); addEdge(overlay,"draw0","draw1",1,"#16a34a");
info="θ=5, наблюдение X=5. Интервал [4;6] содержит θ. Правило покрывает 3 из 5 равновероятных наблюдений."; lineA="Истинное θ — чёрточка; оно не движется."; lineB="Наблюдение сдвигает весь интервал.";
}
if(mode == 1){
addNode(g,"A",[1,0.8],"6"); addNode(g,"B",[3,0.8],"8"); addNode(g,"X",[2,-0.8],"X=7"); addNode(g,"T",[0,1.9],"θ"); addNode(overlay,"scale0",[-5,-0.8],""); addNode(overlay,"scale1",[5,-0.8],""); addEdge(overlay,"scale0","scale1",1,"#64748b"); addNode(overlay,"truth0",[0,-2],""); addNode(overlay,"truth1",[0,2],""); addEdge(overlay,"truth0","truth1",1,"#ea580c"); addNode(overlay,"draw0",[1,0.8],""); addNode(overlay,"draw1",[3,0.8],""); addEdge(overlay,"draw0","draw1",1,"#be123c");
info="θ=5, наблюдение X=7. Интервал [6;8] не содержит θ. Правило покрывает 3 из 5 равновероятных наблюдений."; lineA="Истинное θ — чёрточка; оно не движется."; lineB="Наблюдение сдвигает весь интервал.";
}
if(mode == 2){
addNode(g,"A",[0,0.8],"5"); addNode(g,"B",[4,0.8],"9"); addNode(g,"X",[2,-0.8],"X=7"); addNode(g,"T",[0,1.9],"θ"); addNode(overlay,"scale0",[-5,-0.8],""); addNode(overlay,"scale1",[5,-0.8],""); addEdge(overlay,"scale0","scale1",1,"#64748b"); addNode(overlay,"truth0",[0,-2],""); addNode(overlay,"truth1",[0,2],""); addEdge(overlay,"truth0","truth1",1,"#ea580c"); addNode(overlay,"draw0",[0,0.8],""); addNode(overlay,"draw1",[4,0.8],""); addEdge(overlay,"draw0","draw1",1,"#16a34a");
info="θ=5, наблюдение X=7. Интервал [5;9] содержит θ. Правило покрывает 5 из 5 равновероятных наблюдений."; lineA="Истинное θ — чёрточка; оно не движется."; lineB="Наблюдение сдвигает весь интервал.";
}
if(mode == 3){
addNode(g,"A",[-2,0.8],"3"); addNode(g,"B",[0,0.8],"5"); addNode(g,"X",[-1,-0.8],"X=4"); addNode(g,"T",[0,1.9],"θ"); addNode(overlay,"scale0",[-5,-0.8],""); addNode(overlay,"scale1",[5,-0.8],""); addEdge(overlay,"scale0","scale1",1,"#64748b"); addNode(overlay,"truth0",[0,-2],""); addNode(overlay,"truth1",[0,2],""); addEdge(overlay,"truth0","truth1",1,"#ea580c"); addNode(overlay,"draw0",[-2,0.8],""); addNode(overlay,"draw1",[0,0.8],""); addEdge(overlay,"draw0","draw1",1,"#16a34a");
info="θ=5, наблюдение X=4. Интервал [3;5] содержит θ. Правило покрывает 3 из 5 равновероятных наблюдений."; lineA="Истинное θ — чёрточка; оно не движется."; lineB="Наблюдение сдвигает весь интервал.";
}
  old=mode;
 }
}
]
