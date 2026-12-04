[
description = "{info}"
field width = 17; field height = 10;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gTree"; graph = "gt"; nodeColor = #3b82f6; edgeColor = #64748b; nodeRadius = 13; edgeWidth = 3; labels = true; interactive = false; showWeights = false }
draw Graph { name = "gPath"; graph = "gp"; nodeRadius = 0; edgeColor = #f59e0b; edgeWidth = 6; labels = false; interactive = false; showWeights = false; layer = 1 }
new UI { name = "ed"; type = select; label = "строение дерева"; variable = shape; options = ("base","more"); labels = ("Исходное дерево","Добавить G у E"); default = "base" }
new UI { name = "route"; type = select; label = "какой маршрут выделить"; variable = mode; options = ("far","path"); labels = ("Диаметр","Путь F—E"); default = "far" }
string shape="base"; string mode="far"; string old=""; string info="";
Function nd(g,k,x,y) { addNode(g,k,[x,y]); }
Function segment(a,b) { addEdge(gp,a,b); }
Update {
 if (old!=shape+mode) {
   gt=newGraph(); gp=newGraph();
   nd(gt,"A",-6,0); nd(gt,"B",-3.6,0); nd(gt,"C",-1.2,0); nd(gt,"D",1.2,0); nd(gt,"E",3.6,0); nd(gt,"F",-1.2,2.7);
   addEdge(gt,"A","B"); addEdge(gt,"B","C"); addEdge(gt,"C","D"); addEdge(gt,"D","E"); addEdge(gt,"C","F");
   if (shape=="more") { nd(gt,"G",6,0); addEdge(gt,"E","G"); }
   nd(gp,"A",-6,0); nd(gp,"B",-3.6,0); nd(gp,"C",-1.2,0); nd(gp,"D",1.2,0); nd(gp,"E",3.6,0); nd(gp,"F",-1.2,2.7); nd(gp,"G",6,0);
   float n=6; float diam=4; string ends="A и E"; if(shape=="more"){ n=7; diam=5; ends="A и G"; }
   info="**Пути в дереве.** Вершин "+format(n,0)+", рёбер "+format(n-1,0)+". Между каждыми двумя вершинами ровно один простой путь.";
   info=info+" Диаметр = "+format(diam,0)+(diam==4 ? " ребра" : " рёбер")+"; его крайние вершины — "+ends+".";
   if(mode=="path"){ segment("F","C"); segment("C","D"); segment("D","E"); info=info+" Выбран путь F → C → D → E, длина 3 ребра (не диаметр)."; }
   else {
      segment("A","B"); segment("B","C"); segment("C","D"); segment("D","E");
      if(shape=="more"){ segment("E","G"); }
      info=info+" Выделен наиболее длинный простой путь.";
   }
   old=shape+mode;
 }
}
]
