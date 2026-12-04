[
description = "{info}"
field width = 16; field height = 10; camera type = fixed;
draw Graph { name = "axes"; graph = "axis"; edgeColor = #94a3b8; edgeWidth = 1; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 1 }
draw Graph { name = "reference"; graph = "ref"; edgeColor = #3b82f6; edgeWidth = 5; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 3 }
draw Graph { name = "actual"; graph = "cur"; edgeColor = #f59e0b; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 5 }
draw Graph { name = "velocity"; graph = "velocity"; edgeColor = #a855f7; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Text { name = "x0"; pos = (-6,-0.6); text = "0"; size = 0.9 }
draw Text { name = "x1"; pos = (6,-0.6); text = "π"; size = 0.9 }
new UI { type = slider; label = "начальное смещение A"; variable = aa; min = 0; max = 2; step = 1; default = 1 }
new UI { type = slider; label = "начальная скорость B"; variable = bb; min = -1; max = 1; step = 1; default = 0 }
new UI { type = slider; label = "время t/π"; variable = tt; min = 0; max = 1; step = 0.25; default = 0 }
float pi = 3.141592653589793; string info = ""; float aa = 1; float bb = 0; float tt = 0; float pa = -1; float pb = -2; float pt = -1;
Function num(v) { if (abs(v)<0.0000000001) { return format(0,4); } if (v<0) { return "−"+format(-v,4); } return format(v,4); }
Function node(g, i, value) {
 string z = format(i,0); addNode(g,"n"+z,[-6+12*i/100,2*value]);
 if (i>0) { addEdge(g,"n"+format(i-1,0),"n"+z); }
}
Update {
 if (aa != pa || bb != pb || tt != pt) {
  axis = newGraph(); ref = newGraph(); cur = newGraph(); velocity = newGraph();
  addNode(axis,"a",[-6,0]); addNode(axis,"b",[6,0]); addEdge(axis,"a","b");
  addNode(axis,"c",[-6,-4.2]); addNode(axis,"d",[-6,4.2]); addEdge(axis,"c","d");
  addNode(axis,"e",[6,-4.2]); addNode(axis,"f",[6,4.2]); addEdge(axis,"e","f");
 float a = aa*cos(pi*tt)+bb*sin(pi*tt);
  float v = -aa*sin(pi*tt)+bb*cos(pi*tt);
  repeat (101) {
   float x = pi*i/100; float y = sin(x);
   if (i == 0 || i == 100) { y = 0; }
   if (aa != 0) { node(ref,i,aa*y); }
   if (bb != 0) { node(velocity,i,bb*y); }
   if (abs(a) > 0.0000000001) { node(cur,i,a*y); }
  }
  info = "**Начальные данные:** A = " + format(aa,0) + " задаёт смещение (синий), B = " + format(bb,0) + " — скорость (фиолетовый) при t = 0. Концы струны закреплены при любом t.\n\nПри t/π = " + format(tt,2) + " смещение (оранжевый) = " + num(a) + "·sin(x); скорость = " + num(v) + "·sin(x).";
  if (abs(a) < 0.0000000001 && abs(v) > 0.0000000001) { info = info + " Струна находится на оси, но движется."; }
  pa = aa; pb = bb; pt = tt;
 }
}
]
