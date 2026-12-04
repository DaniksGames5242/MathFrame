[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed; drag smoothing = 0;
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }

show axes = true; show grid = true;
float b = 4; float px = 2; float py = 1; float key = -100; string info = "";
func f(x) = b-x;
func g(x) = x-1;
draw Function { name = "upper"; f = "f"; xmin = -6; xmax = 6; color = #3b82f6; thickness = 2 }
draw Function { name = "lower"; f = "g"; xmin = -6; xmax = 6; color = #f97316; thickness = 2 }
draw Graph { name = "one"; graph = "one"; nodeColor = #3b82f6; nodeRadius = 4; labels = false; interactive = false; showWeights = false }
draw Graph { name = "two"; graph = "two"; nodeColor = #f97316; nodeRadius = 4; labels = false; interactive = false; showWeights = false }
draw Graph { name = "both"; graph = "both"; nodeColor = #22c55e; nodeRadius = 6; labels = false; interactive = false; showWeights = false }
new Point { name = "P"; pos = (2,1); color = #e879f9; dynamic = false; collision = false }
new Point { name = "I"; pos = (2.5,1.5); color = #22c55e; dynamic = false; collision = false }
new UI { type = slider; label = "параметр b в y ≤ b−x"; variable = b; min = -3; max = 5; step = 1; default = 4 }
new UI { type = slider; label = "абсцисса проверяемой точки"; variable = px; min = -5; max = 5; step = 1; default = 2 }
new UI { type = slider; label = "ордината проверяемой точки"; variable = py; min = -5; max = 5; step = 1; default = 1 }
Update {
  if (b != key) {
    key = b; both = newGraph(); one = newGraph(); two = newGraph();
    repeat(11) { float x = i-5;
      repeat(11) { float y = i-5; string id = num(x,0)+":"+num(y,0);
        if (y<=b-x && y>=x-1) { addNode(both,id,[x,y]); }
        else { if (y<=b-x) { addNode(one,id,[x,y]); } if (y>=x-1) { addNode(two,id,[x,y]); } }
      }
    }
  }
  I.pos.x = (b+1)/2; I.pos.y = (b-1)/2; P.pos.x = px; P.pos.y = py;
  string upperStatus = "нет"; if (py<=b-px) { upperStatus="да"; }
  string bot = "нет"; if (py>=px-1) { bot="да"; }
  string answer = "не подходит"; if (upperStatus=="да" && bot=="да") { answer="подходит"; }
  info = "Пересечение границ: (" + num(I.pos.x,1) + "; " + num(I.pos.y,1) + "). Точка (" + num(px,0) + "; " + num(py,0) + "): верхнее условие — " + upperStatus + ", нижнее — " + bot + ". Для системы точка " + answer + ". Зелёным показана целочисленная выборка пересечения.";
}
]