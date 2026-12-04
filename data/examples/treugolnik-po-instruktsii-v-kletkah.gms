[
description = "{info}"
field width = 12; field height = 10; camera type = fixed;
float stage = 1; float run = 4; string info = ""; float initialized = 0;
new UI { type = slider; label = "Шаг построения"; variable = stage; min = 1; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "Клеток вправо"; variable = run; min = 2; max = 6; step = 1; default = 4 }
new Point { name = "A"; pos = (-4,-2); dynamic = false; collision = false; text = true("Начало") }
new Point { name = "B"; pos = (0,-2); dynamic = false; collision = false }
new Point { name = "C"; pos = (0,1); dynamic = false; collision = false; active = false }
new Line { name = "first"; pos = (A,B); color = #2563eb; thickness = 5 }
new Line { name = "second"; pos = (B,C); color = #ea580c; thickness = 5; active = false }
new Line { name = "close"; pos = (C,A); color = #16a34a; thickness = 5; active = false }
draw Graph { name = "checkedGrid"; graph = "grid"; nodeRadius = 0; edgeWidth = 1; interactive = false }
Update {
 if (initialized == 0) {
  grid = newGraph();
  repeat(10) {
   string n = format(i,0);
   addNode(grid,"a"+n,[i-5,-3],""); addNode(grid,"b"+n,[i-5,3],"");
   addEdge(grid,"a"+n,"b"+n,1,"#a5b4c7");
  }
  repeat(7) {
   string n = format(i,0);
   addNode(grid,"c"+n,[-5,i-3],""); addNode(grid,"d"+n,[4,i-3],"");
   addEdge(grid,"c"+n,"d"+n,1,"#a5b4c7");
  }
  initialized = 1;
 }
 B.pos.x = run - 4; C.pos.x = run - 4;
 C.active = stage >= 2; second.active = stage >= 2; close.active = stage >= 3;
 info = "Шаг 1: от начала " + format(run,0) + " клетки вправо. Пока есть только один отрезок.";
 if(stage == 2){info = "Шаг 2: от правого конца 3 клетки вверх. Есть две стороны, контур открыт.";}
 if(stage == 3){info = "Шаг 3: соединяем верхнюю точку с началом. Контур замкнут: три стороны, нижняя — " + format(run,0) + " кл.";}
}
]
