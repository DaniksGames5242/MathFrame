[
description = "{info}"
field width = 17; field height = 11;
camera type = fixed;
show grid=false; show axes=false;
float mode=0; float old=-1; string info=""; string lineA=""; string lineB="";
new UI { type = button; label = "Начать с одинаковых данных"; action = "mode=0" }
new UI { type = button; label = "Переставить успехи"; action = "mode=1" }
new UI { type = button; label = "Добавить успех"; action = "mode=2" }
new UI { type = button; label = "Сравнить с одним успехом"; action = "mode=3" }
draw Graph {name="verticesAndEdges"; graph="g"; nodeColor=#2563eb; edgeColor=#64748b; nodeRadius=12; edgeWidth=3; labels=true; interactive=false; showWeights = false;}
draw Graph {name="highlightAndArcs"; graph="overlay"; nodeRadius=0; edgeWidth=4; labels=false; interactive=false; showWeights=false;}
draw Text {name="firstLine"; pos=(0,-3.3); text=lineA; size=0.76}
draw Text {name="secondLine"; pos=(0,-4.35); text=lineB; size=0.72}
Update{
 if(old!=mode){
  g=newGraph(); overlay=newGraph();
  if(mode == 0){
addNode(g,"A",[-4.5,-1.7],"¼"); addNode(g,"B",[0,-1.7],"½"); addNode(g,"C",[4.5,-1.7],"¾"); addNode(overlay,"LX0x0",[-4.73,-1.7],""); addNode(overlay,"LX0x1",[-4.73,-0.75078125],""); addEdge(overlay,"LX0x0","LX0x1",1,"#2563eb"); addNode(overlay,"LY0x0",[-4.27,-1.7],""); addNode(overlay,"LY0x1",[-4.27,-0.75078125],""); addEdge(overlay,"LY0x0","LY0x1",1,"#ea580c"); addNode(overlay,"LX1x0",[-0.23,-1.7],""); addNode(overlay,"LX1x1",[-0.23,-0.012499999999999956],""); addEdge(overlay,"LX1x0","LX1x1",1,"#2563eb"); addNode(overlay,"LY1x0",[0.23,-1.7],""); addNode(overlay,"LY1x1",[0.23,-0.012499999999999956],""); addEdge(overlay,"LY1x0","LY1x1",1,"#ea580c"); addNode(overlay,"LX2x0",[4.27,-1.7],""); addNode(overlay,"LX2x1",[4.27,-0.75078125],""); addEdge(overlay,"LX2x0","LX2x1",1,"#2563eb"); addNode(overlay,"LY2x0",[4.73,-1.7],""); addNode(overlay,"LY2x1",[4.73,-0.75078125],""); addEdge(overlay,"LY2x0","LY2x1",1,"#ea580c");
info="Выборки 1100 и 1100. Успехов 2 и 2. L₁=0,035156 / 0,0625 / 0,035156, L₂=0,035156 / 0,0625 / 0,035156. Совпадают при каждом p."; lineA="Три значения p: ¼, ½ и ¾."; lineB="Синий — первая выборка, оранжевый — вторая.";
}
if(mode == 1){
addNode(g,"A",[-4.5,-1.7],"¼"); addNode(g,"B",[0,-1.7],"½"); addNode(g,"C",[4.5,-1.7],"¾"); addNode(overlay,"LX0x0",[-4.73,-1.7],""); addNode(overlay,"LX0x1",[-4.73,-0.75078125],""); addEdge(overlay,"LX0x0","LX0x1",1,"#2563eb"); addNode(overlay,"LY0x0",[-4.27,-1.7],""); addNode(overlay,"LY0x1",[-4.27,-0.75078125],""); addEdge(overlay,"LY0x0","LY0x1",1,"#ea580c"); addNode(overlay,"LX1x0",[-0.23,-1.7],""); addNode(overlay,"LX1x1",[-0.23,-0.012499999999999956],""); addEdge(overlay,"LX1x0","LX1x1",1,"#2563eb"); addNode(overlay,"LY1x0",[0.23,-1.7],""); addNode(overlay,"LY1x1",[0.23,-0.012499999999999956],""); addEdge(overlay,"LY1x0","LY1x1",1,"#ea580c"); addNode(overlay,"LX2x0",[4.27,-1.7],""); addNode(overlay,"LX2x1",[4.27,-0.75078125],""); addEdge(overlay,"LX2x0","LX2x1",1,"#2563eb"); addNode(overlay,"LY2x0",[4.73,-1.7],""); addNode(overlay,"LY2x1",[4.73,-0.75078125],""); addEdge(overlay,"LY2x0","LY2x1",1,"#ea580c");
info="Выборки 1100 и 0011. Успехов 2 и 2. L₁=0,035156 / 0,0625 / 0,035156, L₂=0,035156 / 0,0625 / 0,035156. Совпадают при каждом p."; lineA="Три значения p: ¼, ½ и ¾."; lineB="Синий — первая выборка, оранжевый — вторая.";
}
if(mode == 2){
addNode(g,"A",[-4.5,-1.7],"¼"); addNode(g,"B",[0,-1.7],"½"); addNode(g,"C",[4.5,-1.7],"¾"); addNode(overlay,"LX0x0",[-4.73,-1.7],""); addNode(overlay,"LX0x1",[-4.73,-0.75078125],""); addEdge(overlay,"LX0x0","LX0x1",1,"#2563eb"); addNode(overlay,"LY0x0",[-4.27,-1.7],""); addNode(overlay,"LY0x1",[-4.27,-1.38359375],""); addEdge(overlay,"LY0x0","LY0x1",1,"#ea580c"); addNode(overlay,"LX1x0",[-0.23,-1.7],""); addNode(overlay,"LX1x1",[-0.23,-0.012499999999999956],""); addEdge(overlay,"LX1x0","LX1x1",1,"#2563eb"); addNode(overlay,"LY1x0",[0.23,-1.7],""); addNode(overlay,"LY1x1",[0.23,-0.012499999999999956],""); addEdge(overlay,"LY1x0","LY1x1",1,"#ea580c"); addNode(overlay,"LX2x0",[4.27,-1.7],""); addNode(overlay,"LX2x1",[4.27,-0.75078125],""); addEdge(overlay,"LX2x0","LX2x1",1,"#2563eb"); addNode(overlay,"LY2x0",[4.73,-1.7],""); addNode(overlay,"LY2x1",[4.73,1.14765625],""); addEdge(overlay,"LY2x0","LY2x1",1,"#ea580c");
info="Выборки 1100 и 1011. Успехов 2 и 3. L₁=0,035156 / 0,0625 / 0,035156, L₂=0,011719 / 0,0625 / 0,105469. Зависят от p по-разному."; lineA="Три значения p: ¼, ½ и ¾."; lineB="Синий — первая выборка, оранжевый — вторая.";
}
if(mode == 3){
addNode(g,"A",[-4.5,-1.7],"¼"); addNode(g,"B",[0,-1.7],"½"); addNode(g,"C",[4.5,-1.7],"¾"); addNode(overlay,"LX0x0",[-4.73,-1.7],""); addNode(overlay,"LX0x1",[-4.73,-0.75078125],""); addEdge(overlay,"LX0x0","LX0x1",1,"#2563eb"); addNode(overlay,"LY0x0",[-4.27,-1.7],""); addNode(overlay,"LY0x1",[-4.27,1.14765625],""); addEdge(overlay,"LY0x0","LY0x1",1,"#ea580c"); addNode(overlay,"LX1x0",[-0.23,-1.7],""); addNode(overlay,"LX1x1",[-0.23,-0.012499999999999956],""); addEdge(overlay,"LX1x0","LX1x1",1,"#2563eb"); addNode(overlay,"LY1x0",[0.23,-1.7],""); addNode(overlay,"LY1x1",[0.23,-0.012499999999999956],""); addEdge(overlay,"LY1x0","LY1x1",1,"#ea580c"); addNode(overlay,"LX2x0",[4.27,-1.7],""); addNode(overlay,"LX2x1",[4.27,-0.75078125],""); addEdge(overlay,"LX2x0","LX2x1",1,"#2563eb"); addNode(overlay,"LY2x0",[4.73,-1.7],""); addNode(overlay,"LY2x1",[4.73,-1.38359375],""); addEdge(overlay,"LY2x0","LY2x1",1,"#ea580c");
info="Выборки 1100 и 0100. Успехов 2 и 1. L₁=0,035156 / 0,0625 / 0,035156, L₂=0,105469 / 0,0625 / 0,011719. Зависят от p по-разному."; lineA="Три значения p: ¼, ½ и ¾."; lineB="Синий — первая выборка, оранжевый — вторая.";
}
  old=mode;
 }
}
]
