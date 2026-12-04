[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Раскрыть старт A"; action = "mode=0" }
new UI { type = button; label = "Раскрыть B"; action = "mode=1" }
new UI { type = button; label = "Дойти до F"; action = "mode=2" }
new UI { type = button; label = "Убрать ребро DF"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-5,0],"A:0"); addNode(g,"B",[-2.45,2],"B:1"); addNode(g,"C",[-2.45,-1.7],"C:1"); addNode(g,"D",[0.8,2],"D:–"); addNode(g,"E",[0.8,-1.7],"E:–"); addNode(g,"F",[4.7,1.3],"F:–"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",1,"#16a34a"); addEdge(g,"B","D",1,"#64748b"); addEdge(g,"C","E",1,"#64748b"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"D","F",1,"#64748b");
info="Старт A; раскрыта A. Очередь: B, C. d(A,F) = ещё не найдено."; lineA="Очередь: B, C"; lineB="Без метки: D, E, F";
}
if(mode == 1){
addNode(g,"A",[-5,0],"A:0"); addNode(g,"B",[-2.45,2],"B:1"); addNode(g,"C",[-2.45,-1.7],"C:1"); addNode(g,"D",[0.8,2],"D:2"); addNode(g,"E",[0.8,-1.7],"E:–"); addNode(g,"F",[4.7,1.3],"F:–"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","E",1,"#64748b"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"D","F",1,"#64748b");
info="Старт A; раскрыта B. Очередь: C, D. d(A,F) = ещё не найдено."; lineA="Очередь: C, D"; lineB="Без метки: E, F";
}
if(mode == 2){
addNode(g,"A",[-5,0],"A:0"); addNode(g,"B",[-2.45,2],"B:1"); addNode(g,"C",[-2.45,-1.7],"C:1"); addNode(g,"D",[0.8,2],"D:2"); addNode(g,"E",[0.8,-1.7],"E:2"); addNode(g,"F",[4.7,1.3],"F:3"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","E",1,"#16a34a"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"D","F",1,"#16a34a");
info="Старт A; раскрыта D. Очередь: E, F. d(A,F) = 3."; lineA="Очередь: E, F"; lineB="Подпись вершины: число рёбер от старта.";
}
if(mode == 3){
addNode(g,"A",[-5,0],"A:0"); addNode(g,"B",[-2.45,2],"B:1"); addNode(g,"C",[-2.45,-1.7],"C:1"); addNode(g,"D",[0.8,2],"D:2"); addNode(g,"E",[0.8,-1.7],"E:2"); addNode(g,"F",[4.7,1.3],"F:–"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",1,"#16a34a"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","E",1,"#16a34a"); addEdge(g,"D","E",1,"#64748b");
info="Старт A; раскрыта E. Очередь: ∅. d(A,F) = ∞."; lineA="Очередь: пусто"; lineB="Без метки: F";
}
  old=mode;
 }
}
]
