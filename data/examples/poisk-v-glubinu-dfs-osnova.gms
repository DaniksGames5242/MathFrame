[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Старт A"; action = "mode=0" }
new UI { type = button; label = "Уйти в ветку через D"; action = "mode=1" }
new UI { type = button; label = "Достичь C"; action = "mode=2" }
new UI { type = button; label = "Откатить ветку"; action = "mode=3" }
new UI { type = button; label = "Продолжить к F"; action = "mode=4" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-5,0],"[A]"); addNode(g,"B",[-2.45,2],"B"); addNode(g,"C",[-2.45,-1.7],"C"); addNode(g,"D",[0.8,2],"D"); addNode(g,"E",[0.8,-1.7],"E"); addNode(g,"F",[4.7,1.3],"F"); addEdge(g,"A","B",1,"#64748b"); addEdge(g,"A","C",1,"#64748b"); addEdge(g,"B","D",1,"#64748b"); addEdge(g,"C","E",1,"#64748b"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"D","F",1,"#64748b");
info="Старт в A. Стек: A. Посещено: A."; lineA="Стек: A"; lineB="Зелёный путь — текущая ветка.";
}
if(mode == 1){
addNode(g,"A",[-5,0],"[A]"); addNode(g,"B",[-2.45,2],"[B]"); addNode(g,"C",[-2.45,-1.7],"C"); addNode(g,"D",[0.8,2],"[D]"); addNode(g,"E",[0.8,-1.7],"E"); addNode(g,"F",[4.7,1.3],"F"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",1,"#64748b"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","E",1,"#64748b"); addEdge(g,"D","E",1,"#64748b"); addEdge(g,"D","F",1,"#64748b");
info="Вперёд B→D. Стек: A, B, D. Посещено: A, B, D."; lineA="Стек: A, B, D"; lineB="Зелёный путь — текущая ветка.";
}
if(mode == 2){
addNode(g,"A",[-5,0],"[A]"); addNode(g,"B",[-2.45,2],"[B]"); addNode(g,"C",[-2.45,-1.7],"[C]"); addNode(g,"D",[0.8,2],"[D]"); addNode(g,"E",[0.8,-1.7],"[E]"); addNode(g,"F",[4.7,1.3],"F"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",1,"#64748b"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","E",1,"#16a34a"); addEdge(g,"D","E",1,"#16a34a"); addEdge(g,"D","F",1,"#64748b");
info="Вперёд E→C. Стек: A, B, D, E, C. Посещено: A, B, D, E, C."; lineA="Стек: A, B, D, E, C"; lineB="Зелёный путь — текущая ветка.";
}
if(mode == 3){
addNode(g,"A",[-5,0],"[A]"); addNode(g,"B",[-2.45,2],"[B]"); addNode(g,"C",[-2.45,-1.7],"[C]"); addNode(g,"D",[0.8,2],"[D]"); addNode(g,"E",[0.8,-1.7],"[E]"); addNode(g,"F",[4.7,1.3],"F"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",1,"#64748b"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","E",1,"#ea580c"); addEdge(g,"D","E",1,"#ea580c"); addEdge(g,"D","F",1,"#64748b");
info="Возврат из E. Стек: A, B, D. Посещено: A, B, D, E, C."; lineA="Стек: A, B, D"; lineB="Зелёный путь — текущая ветка.";
}
if(mode == 4){
addNode(g,"A",[-5,0],"[A]"); addNode(g,"B",[-2.45,2],"[B]"); addNode(g,"C",[-2.45,-1.7],"[C]"); addNode(g,"D",[0.8,2],"[D]"); addNode(g,"E",[0.8,-1.7],"[E]"); addNode(g,"F",[4.7,1.3],"[F]"); addEdge(g,"A","B",1,"#16a34a"); addEdge(g,"A","C",1,"#64748b"); addEdge(g,"B","D",1,"#16a34a"); addEdge(g,"C","E",1,"#ea580c"); addEdge(g,"D","E",1,"#ea580c"); addEdge(g,"D","F",1,"#16a34a");
info="Вперёд D→F. Стек: A, B, D, F. Посещено: A, B, D, E, C, F."; lineA="Стек: A, B, D, F"; lineB="Зелёный путь — текущая ветка.";
}
  old=mode;
 }
}
]
