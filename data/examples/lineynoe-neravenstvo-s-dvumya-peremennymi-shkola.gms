[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed; drag smoothing = 0;
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }

show axes = true; show grid = true;
float b = 1; float px = 2; float py = 3; string mode = "strict"; string info = ""; string key = "";
draw Graph { name = "ok"; graph = "good"; nodeColor = #22c55e; nodeRadius = 4; labels = false; interactive = false; showWeights = false }
draw Graph { name = "border"; graph = "line"; edgeColor = #3b82f6; edgeWidth = 2; nodeRadius = 0; labels = false; interactive = false; showWeights = false }
new Point { name = "P"; pos = (2,3); color = #f59e0b; dynamic = false; collision = false }
new UI { type = select; label = "знак"; variable = mode; options = ("strict","weak"); labels = ("y > x + b","y ≥ x + b"); default = "strict" }
new UI { type = slider; label = "сдвиг b"; variable = b; min = -3; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "абсцисса точки x"; variable = px; min = -5; max = 5; step = 1; default = 2 }
new UI { type = slider; label = "ордината точки y"; variable = py; min = -5; max = 5; step = 1; default = 3 }
Update {
  string t = mode + num(b,0);
  if (t != key) {
    key = t; good = newGraph(); line = newGraph();
    repeat(11) { float xx = i-5;
      repeat(11) { float yy = i-5; if (yy>xx+b || (mode=="weak" && yy==xx+b)) { addNode(good,num(xx,0)+":"+num(yy,0),[xx,yy]); } }
    }
    repeat(24) {
      float a = -6+i*0.5;
      if (mode=="weak" || i-2*floor(i/2)==0) {
        addNode(line,"a"+num(i,0),[a,a+b]); addNode(line,"b"+num(i,0),[a+0.5,a+0.5+b]);
        addEdge(line,"a"+num(i,0),"b"+num(i,0));
      }
    }
  }
  P.pos.x = px; P.pos.y = py;
  string boundary = "граница пунктирная и исключена"; if (mode=="weak") { boundary = "граница сплошная и включена"; }
  string status = "не подходит"; if (py>px+b || (mode=="weak" && py==px+b)) { status = "подходит"; }
  info = "Решение — полуплоскость выше прямой y = x + b; " + boundary + ". Для точки (" + num(px,0) + "; " + num(py,0) + "): y = " + num(py,0) + ", x + b = " + num(px+b,0) + ". Точка " + status + ". Зелёные отметки — целочисленная выборка области, не все её точки.";
}
]