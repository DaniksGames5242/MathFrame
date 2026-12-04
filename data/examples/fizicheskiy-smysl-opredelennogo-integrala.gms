[
description = "{info}"
field width = 14; field height = 10; camera type = fixed; drag smoothing = 0;
show axes = true; show grid = true;
float t = 3; string mode = "position"; string info = ""; float old = -1;
func vel(x) = 2-x;
draw Function { name = "velocity"; f = "vel"; xmin = 0; xmax = 5; color = #3b82f6; thickness = 3 }
draw Graph { name = "areas"; graph = "area"; nodeRadius = 0; edgeWidth = 3; labels = false; interactive = false; showWeights = false }
new Point { name = "T"; pos = (3,-1); color = #f97316; dynamic = false; collision = false }
new UI { type = slider; label = "конец наблюдения T, с"; variable = t; min = 0; max = 5; step = 1; default = 3 }
new UI { type = select; label = "что накопилось"; variable = mode; options = ("position","length"); labels = ("Перемещение","Пройденный путь"); default = "position" }
Function n(v) { if(v < 0) { return "−" + format(-v,2); } return format(v,2); }
Update {
  T.pos.x = t; T.pos.y = vel(t);
  if (old != t) {
    old = t; area = newGraph(); repeat (33) {
      float u = t*i/32; string a = "a"+format(i,0); string b = "b"+format(i,0);
      addNode(area,a,[u,0]); addNode(area,b,[u,vel(u)]);
      if (u <= 2) { addEdge(area,a,b,1,"#86efac"); } else { addEdge(area,a,b,1,"#fb923c"); }
    }
  }
  float pos = 2*t-t*t/2;
  float neg = 0; if (t > 2) { neg = (t-2)*(t-2)/2; }
  if (mode == "position") { info = "T = "+format(t,0)+" с. Перемещение: "+n(pos)+" м (площади под осью со знаком минус)."; }
  else { info = "T = "+format(t,0)+" с. Пройденный путь: "+n(pos+2*neg)+" м (обе части пути складываются)."; }
}
]
