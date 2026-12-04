[
description = "{info}"
field width = 16; field height = 10; camera type = fixed;
draw Graph { name = "axes"; graph = "axis"; edgeColor = #94a3b8; edgeWidth = 1; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 1 }
draw Graph { name = "reference"; graph = "ref"; edgeColor = #3b82f6; edgeWidth = 5; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 3 }
draw Graph { name = "actual"; graph = "cur"; edgeColor = #f59e0b; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 5 }
draw Graph { name = "velocity"; graph = "velocity"; edgeColor = #a855f7; edgeWidth = 3; nodeRadius = 0; labels = false; interactive = false; showWeights = false; layer = 4 }
draw Text { name = "x0"; pos = (-6,-0.6); text = "0"; size = 0.9 }
draw Text { name = "x1"; pos = (6,-0.6); text = "π"; size = 0.9 }
new UI { type = select; label = "пространственные данные"; variable = mode; options = ("dir","neu","bad"); labels = ("Дирихле: значения 0","Нейман: потоки 0","Несовместимое начало"); default = "dir" }
new UI { type = slider; label = "время t"; variable = tt; min = 0; max = 1; step = 0.1; default = 0 }
float pi = 3.141592653589793; string info = ""; string mode = "dir"; string pm = ""; float tt = 0; float pt = -1;
Function num(v) { if (abs(v)<0.0000000001) { return format(0,4); } if (v<0) { return "−"+format(-v,4); } return format(v,4); }
Function node(g, i, value) {
 string z = format(i,0); addNode(g,"n"+z,[-6+12*i/100,2*value]);
 if (i>0) { addEdge(g,"n"+format(i-1,0),"n"+z); }
}
Update {
 if (pm != mode || pt != tt) {
  axis = newGraph(); ref = newGraph(); cur = newGraph(); velocity = newGraph();
  addNode(axis,"a",[-6,0]); addNode(axis,"b",[6,0]); addEdge(axis,"a","b");
  addNode(axis,"c",[-6,-4.2]); addNode(axis,"d",[-6,4.2]); addEdge(axis,"c","d");
  addNode(axis,"e",[6,-4.2]); addNode(axis,"f",[6,4.2]); addEdge(axis,"e","f");
 float e = exp(-tt);
  repeat (101) {
   float x = pi*i/100; float y = sin(x);
   if (i == 0 || i == 100) { y = 0; }
   if (mode == "neu") { y = cos(x); }
   if (mode == "bad") { y = y + 1; }
   node(ref,i,y);
   if (mode != "bad") { node(cur,i,e*y); }
  }
  if (mode == "dir") { info = "**Дирихле:** на концах u(0,t) = u(π,t) = 0 для всех t. Начало sin(x) совместимо. В момент t = " + format(tt,2) + " значения концов: 0 и 0; производные на концах: " + num(e) + " и " + num(-e) + " — они не заданы условием."; }
  if (mode == "neu") { info = "**Нейман:** uₓ(0,t) = uₓ(π,t) = 0, то есть потока через концы нет. Начало cos(x) совместимо. В момент t = " + format(tt,2) + " значения концов: " + num(e) + " и " + num(-e) + ", производные: 0 и 0."; }
  if (mode == "bad") { info = "**Несовместимость в углах:** начальный профиль 1 + sin(x) даёт значения концов 1 и 1, а условие Дирихле требует 0 и 0 уже при t = 0. Непрерывность в углах нарушена: оранжевая эволюция не строится, показан только синий начальный профиль."; }
  pm = mode; pt = tt;
 }
}
]
