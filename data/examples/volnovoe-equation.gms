[
description = "{info}"
field width = 16; field height = 10; camera type = fixed;
draw Graph { name = "ga"; graph = "axes"; edgeColor = #94a3b8; edgeWidth = 1; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 1 }
draw Graph { name = "gi"; graph = "ini"; edgeColor = #3b82f6; edgeWidth = 5; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 3 }
draw Graph { name = "gc"; graph = "cur"; edgeColor = #f59e0b; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Text { name = "T0"; pos = (-6.1, -0.8); text = "0"; size = 0.8 }
draw Text { name = "T1"; pos = (6.1, -0.8); text = "π"; size = 0.8 }
new UI { type = slider; label = "номер моды n"; variable = nn; min = 1; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "время t/π"; variable = tt; min = 0; max = 1; step = 0.25; default = 0 }
float pi = 3.141592653589793; float nn = 1; float tt = 0; float pn = 0; float pt = -1; string info = "";
Function val(x) { return sin(nn * pi * x); }
Function num(x) { if (abs(x) < 0.0000000001) { return format(0, 4); } if (x < 0) { return "−" + format(-x, 4); } return format(x, 4); }
Update {
 if (pn != nn || pt != tt) {
  axes = newGraph(); ini = newGraph(); cur = newGraph();
  addNode(axes, "a", [-6,0]); addNode(axes, "b", [6,0]); addEdge(axes, "a", "b");
  addNode(axes, "c", [-6,-3.3]); addNode(axes, "d", [-6,3.3]); addEdge(axes, "c", "d");
  addNode(axes, "e", [6,-3.3]); addNode(axes, "f", [6,3.3]); addEdge(axes, "e", "f");
  float amp = cos(nn*pi*tt);
  repeat (101) {
   float x = i / 100; float u = val(x); string s = format(i, 0);
   if (i == 0 || i == 100) { u = 0; }
   addNode(ini, "i" + s, [-6 + 12*x,3*u]);
   if (i > 0) { addEdge(ini,"i"+format(i-1,0),"i"+s); }
   if (abs(amp) > 0.0000000001) {
    addNode(cur,"c"+s,[-6+12*x,3*u*amp]);
    if (i > 0) { addEdge(cur,"c"+format(i-1,0),"c"+s); }
   }
  }
  info = "**Волновое уравнение:** 0 ≤ x ≤ π, n = " + format(nn,0) + ", t/π = " + format(tt,2) + ". Концы всегда равны нулю. Синяя линия — начальный профиль sin(nx), оранжевая — текущий.\n\nМножитель cos(nt) = **" + num(amp) + "**.";
  info = info + " Амплитуда скорости n·|sin(nt)| = " + num(nn*abs(sin(nn*pi*tt))) + "."; if (abs(amp) < 0.0000000001) { info = info + " Текущий профиль лежит на оси: смещение равно нулю, но струна движется."; }
  pn = nn; pt = tt;
 }
}
]
