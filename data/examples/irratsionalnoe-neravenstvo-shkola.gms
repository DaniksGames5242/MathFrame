[
description = "{info}"
field width = 24; field height = 12; camera type = fixed; drag smoothing = 0;
float b = 2; string cmp = "le"; string info = ""; string last = "";
show axes = true; show grid = true;
draw Graph { name = "ray"; graph = "sol"; nodeRadius = 0; edgeWidth = 6; labels = false; interactive = false; showWeights = false }
func f(x) = sqrt(x+1);
func g(x) = b;
draw Function { name = "root"; f = "f"; xmin = -1; xmax = 10; color = #3b82f6; thickness = 3 }
draw Function { name = "const"; f = "g"; xmin = -10; xmax = 10; color = #f97316; thickness = 2 }
new UI { type = slider; label = "правая часть b"; variable = b; min = -2; max = 3; step = 1; default = 2 }
new UI { type = select; label = "знак сравнения"; variable = cmp; options = ("le","lt","ge","gt"); labels = ("≤ — не больше","< — меньше","≥ — не меньше","> — больше"); default = "le" }
new Point { name = "L"; pos = (-1,0); color = #22c55e; dynamic = false; collision = false; active = false }
new Point { name = "R"; pos = (3,0); color = #22c55e; dynamic = false; collision = false; active = false }
Function n(v) { if(v < 0) { return "−"+format(-v,0); } return format(v,0); }
Function line(a,z) {
 addNode(sol,"a",[a,0]); addNode(sol,"z",[z,0]); addEdge(sol,"a","z",1,"#22c55e");
}
Update {
 string key = cmp+format(b,0);
 if (key != last) {
  last = key; sol = newGraph(); L.active = false; R.active = false;
  float delim = b*b-1; L.pos.x = -1; R.pos.x = delim;
  string result = ""; string reason = "";
  if (b < 0) {
   reason = "Правая часть отрицательна, а корень неотрицателен: в квадрат не возводим.";
   if (cmp == "le" || cmp == "lt") { result = "нет решений"; }
   else { result = "[−1; +∞)"; line(-1,11); L.active = true; }
  }
  if (b == 0) {
   reason = "Корень равен нулю только при x = −1.";
   if (cmp == "le") { result = "{−1}"; L.active = true; }
   if (cmp == "lt") { result = "нет решений"; }
   if (cmp == "ge") { result = "[−1; +∞)"; line(-1,11); L.active = true; }
   if (cmp == "gt") { result = "(−1; +∞)"; line(-1,11); }
  }
  if (b > 0) {
   reason = "Обе части неотрицательны: сравниваем x + 1 и "+n(b*b)+".";
   if (cmp == "le") { result = "[−1; "+n(delim)+"]"; line(-1,delim); L.active = true; R.active = true; }
   if (cmp == "lt") { result = "[−1; "+n(delim)+")"; line(-1,delim); L.active = true; }
   if (cmp == "ge") { result = "["+n(delim)+"; +∞)"; line(delim,11); R.active = true; }
   if (cmp == "gt") { result = "("+n(delim)+"; +∞)"; line(delim,11); }
  }
  info = "ОДЗ: x ≥ −1. "+reason+" Решение: "+result+". Зелёная точка отмечает включённый конец.";
 }
}
]
