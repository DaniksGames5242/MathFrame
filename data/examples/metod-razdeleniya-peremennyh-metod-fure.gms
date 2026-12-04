[
description = "{info}"
field width = 16; field height = 10; camera type = fixed;
draw Graph { name = "axes"; graph = "axis"; edgeColor = #94a3b8; edgeWidth = 1; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 1 }
draw Graph { name = "reference"; graph = "ref"; edgeColor = #3b82f6; edgeWidth = 5; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 3 }
draw Graph { name = "actual"; graph = "cur"; edgeColor = #f59e0b; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 5 }
draw Graph { name = "velocity"; graph = "velocity"; edgeColor = #a855f7; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Text { name = "x0"; pos = (-6,-0.6); text = "0"; size = 0.9 }
draw Text { name = "x1"; pos = (6,-0.6); text = "π"; size = 0.9 }
new UI { type = slider; label = "число мод N"; variable = nn; min = 1; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "время t"; variable = tt; min = 0; max = 1; step = 0.1; default = 0 }
float pi = 3.141592653589793; string info = ""; float nn = 1; float tt = 0; float pn = -1; float pt = -1;
Function num(v) { if (abs(v)<0.0000000001) { return format(0,4); } if (v<0) { return "−"+format(-v,4); } return format(v,4); }
Function node(g, i, value) {
 string z = format(i,0); addNode(g,"n"+z,[-6+12*i/100,2*value]);
 if (i>0) { addEdge(g,"n"+format(i-1,0),"n"+z); }
}
Update {
 if (nn != pn || tt != pt) {
  axis = newGraph(); ref = newGraph(); cur = newGraph(); velocity = newGraph();
  addNode(axis,"a",[-6,0]); addNode(axis,"b",[6,0]); addEdge(axis,"a","b");
  addNode(axis,"c",[-6,-4.2]); addNode(axis,"d",[-6,4.2]); addEdge(axis,"c","d");
  addNode(axis,"e",[6,-4.2]); addNode(axis,"f",[6,4.2]); addEdge(axis,"e","f");
 float c1 = exp(-tt); float c2 = exp(-4*tt)/2; float c3 = exp(-9*tt)/3; float miss = 0;
  if (nn == 1) { miss = c2*c2+c3*c3; }
  if (nn == 2) { miss = c3*c3; }
  repeat (101) {
   float x = pi*i/100; float a = c1*sin(x); float b = c2*sin(2*x); float c = c3*sin(3*x);
   if (i == 0 || i == 100) { a = 0; b = 0; c = 0; }
   node(ref,i,a+b+c);
   float u = a;
   if (nn > 1) { u = u+b; }
   if (nn > 2) { u = u+c; }
   node(cur,i,u);
  }
  info = "**Разделение переменных:** синим точная сумма трёх тепловых мод; оранжевым первые N = " + format(nn,0) + ". При t = " + format(tt,2) + " коэффициенты: " + num(c1) + "; " + num(c2) + "; " + num(c3) + ".\n\nСреднеквадратичная ошибка по [0;π] = **" + num(sqrt(miss/2)) + "**. Граничные значения нулевые у каждой моды и их суммы.";
  pn = nn; pt = tt;
 }
}
]
