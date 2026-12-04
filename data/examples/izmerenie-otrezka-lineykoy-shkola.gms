[
description = "{info}"
field width = 16; field height = 8; camera type = fixed;
float start = 2; float len = 5; string info = ""; float key = -1;
new Point { name = "A"; pos = (-4,1.3); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "B"; pos = (1,1.3); dynamic = false; collision = false; color = #f59e0b }
new Line { name = "seg"; pos = (A,B); color = #f59e0b; thickness = 6 }
draw Graph { name = "ruler"; graph = "g"; nodeColor = #3b82f6; labels = true; nodeRadius = 0; edgeWidth = 2; interactive = false }
new UI { type = slider; label = "Начальная отметка"; variable = start; min = 0; max = 4; step = 1; default = 2 }
new UI { type = slider; label = "Длина отрезка"; variable = len; min = 1; max = 8; step = 1; default = 5 }
Update {
 if (key < 0) {
   g = newGraph();
   repeat(13) {
     float x=i-6; string n=format(i,0);
     addNode(g, "b"+n,[x,-0.8],""); addNode(g,"t"+n,[x,-0.1],"");
     addEdge(g,"b"+n,"t"+n,1,"#3b82f6");
     addNode(g,"label"+n,[x,-1.62],n);
     if(i>0){addEdge(g,"b"+format(i-1,0),"b"+n,1,"#3b82f6");}
   }
   key=1;
 }
 A.pos.x=start-6; B.pos.x=start+len-6;
 info = "Начало: " + format(start,0) + " см. Конец: " + format(start+len,0) + " см. Длина: " + format(start+len,0) + " − " + format(start,0) + " = " + format(len,0) + " см.";
}
]
