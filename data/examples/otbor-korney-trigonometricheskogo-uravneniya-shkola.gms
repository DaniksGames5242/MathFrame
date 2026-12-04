[
description = "{info}"
field width = 24; field height = 13; camera type = fixed; drag smoothing = 0;
float lo = -7; float hi = 13; string mode = "closed"; string prev = ""; string info = "";
func upper(x) = sqrt(9-x*x)+2;
func lower(x) = -sqrt(9-x*x)+2;
func chord(x) = 3.5;
draw Function { name = "U"; f = "upper"; xmin = -3; xmax = 3; color = #3b82f6; thickness = 3 }
draw Function { name = "D"; f = "lower"; xmin = -3; xmax = 3; color = #3b82f6; thickness = 3 }
draw Function { name = "A"; f = "chord"; xmin = -3.2; xmax = 3.2; color = #94a3b8; thickness = 2 }
new Point { name = "S1"; pos = (2.5980762,3.5); color = #f97316; dynamic = false; collision = false; text = true("π/6") }
new Point { name = "S2"; pos = (-2.5980762,3.5); color = #f97316; dynamic = false; collision = false; text = true("5π/6") }
draw Graph { name = "interval"; graph = "bar"; nodeRadius = 0; edgeWidth = 3; interactive = false; labels = false; showWeights = false }
draw Graph { name = "found"; graph = "valid"; nodeRadius = 10; nodeColor = #22c55e; interactive = false; labels = true; showWeights = false }
new UI { type = slider; label = "левая граница в долях π/6"; variable = lo; min = -12; max = 6; step = 1; default = -7 }
new UI { type = slider; label = "правая граница в долях π/6"; variable = hi; min = 5; max = 18; step = 1; default = 13 }
new UI { type = select; label = "концы промежутка"; variable = mode; options = ("closed","open","left","right"); labels = ("Оба включены [a; b]","Оба исключены (a; b)","Только левый включён [a; b)","Только правый включён (a; b]"); default = "closed" }
Function n(v) { if(v < 0){return "−"+format(-v,0);} return format(v,0); }
Update {
 string key = n(lo)+"/"+n(hi)+mode;
 if (key != prev) {
  prev = key; bar = newGraph(); valid = newGraph();
  bool leftCheck = mode == "closed" || mode == "left"; bool rightCheck = mode == "closed" || mode == "right";
  string rootText = ""; string lhs = "("; string rhs = ")";
  if (leftCheck) { lhs = "["; } if (rightCheck) { rhs = "]"; }
  if (lo <= hi) {
   addNode(bar,"L",[lo*0.52,-3]); addNode(bar,"R",[hi*0.52,-3]); addEdge(bar,"L","R",1,"#94a3b8");
   repeat(31) {
    float z = i-12; float rest = z-12*floor(z/12);
    if ((rest == 1 || rest == 5) && (z > lo || (z == lo && leftCheck)) && (z < hi || (z == hi && rightCheck))) {
     if (rootText != "") { rootText = rootText+", "; }
     rootText = rootText+n(z); addNode(valid,"v"+n(z),[z*0.52,-3],n(z));
    }
   }
  }
  if (rootText == "") { rootText = "нет корней"; }
  info = "sin x = 1/2. Две точки на окружности задают углы π/6 и 5π/6. На прямой, в единицах π/6, промежуток "+lhs+n(lo)+"; "+n(hi)+rhs+". Отобранные номера: "+rootText+".";
 }
}
]
