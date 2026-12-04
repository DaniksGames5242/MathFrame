[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
show grid = false; show axes = false;
draw Graph { name = "gTree"; graph = "gt"; nodeColor = #3b82f6; edgeColor = #64748b; nodeRadius = 13; edgeWidth = 3; labels = true; interactive = false; showWeights = false }
draw Graph { name = "gRoute"; graph = "gr"; nodeRadius = 0; edgeColor = #f59e0b; edgeWidth = 6; labels = false; interactive = false; showWeights = false; layer = 1 }
new UI { name = "kind"; type = select; label = "доступные варианты"; variable = shape; options = ("full","cut"); labels = ("Все добавки","Какао без маршмеллоу"); default = "full" }
new UI { name = "route"; type = select; label = "маршрут от корня"; variable = mode; options = ("lemon","none"); labels = ("Чай с лимоном","Какао без добавки"); default = "lemon" }
string shape="full"; string mode="lemon"; string old=""; string info="";
Function node(g,k,x,y,lab) { addNode(g,k,[x,y],lab); }
Update {
 if (old!=shape+mode) {
   gt=newGraph(); gr=newGraph();
   node(gt,"S",0,4,"Начало"); node(gt,"T",-4.6,1,"Чай"); node(gt,"C",4.6,1,"Какао");
   node(gt,"L",-7.0,-2.8,"лимон"); node(gt,"M",-2.2,-2.8,"мята"); node(gt,"N",2.4,-2.8,"без добавки");
   addEdge(gt,"S","T"); addEdge(gt,"S","C"); addEdge(gt,"T","L"); addEdge(gt,"T","M"); addEdge(gt,"C","N");
   if (shape=="full") { node(gt,"Z",7.2,-2.8,"маршмеллоу"); addEdge(gt,"C","Z"); }
   node(gr,"S",0,4,""); node(gr,"T",-4.6,1,""); node(gr,"C",4.6,1,""); node(gr,"L",-7,-2.8,""); node(gr,"N",2.4,-2.8,"");
   if (mode=="lemon") { addEdge(gr,"S","T"); addEdge(gr,"T","L"); }
   else { addEdge(gr,"S","C"); addEdge(gr,"C","N"); }
   info="**Бинарное дерево выбора.** У каждой вершины не больше двух потомков. Сначала выбираем напиток, потом доступную добавку.";
   if(shape=="full") { info=info+" У чая и какао по 2 варианта: 2 × 2 = 4 листа, то есть 4 полных заказа."; }
   else { info=info+" У чая 2 варианта, у какао 1: 2 + 1 = 3 листа. Умножать 2 × 2 нельзя: не у каждой ветви осталось по 2 продолжения."; }
   if(mode=="lemon") { info=info+" Выделенный выбор: начало → чай → лимон."; }
   else { info=info+" Выделенный выбор: начало → какао → без добавки."; }
   old=shape+mode;
 }
}
]
