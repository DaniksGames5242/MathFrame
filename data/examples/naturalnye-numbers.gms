[
description = "{info}"

field width = 16;
field height = 6;
camera type = fixed; drag smoothing = 0;

// ---- Натуральные числа 1, 2, 3, … — цепочка «следующее число»: между соседними других нет.
// Синий — a, оранжевый — b, зелёный — результат действия, если он снова натуральное число. ----
draw Graph { name = "gC"; graph = "gc"; nodeColor = #3b82f633; edgeColor = #3b82f688; nodeRadius = 15; labels = true; interactive = false; showWeights = false; edgeWidth = 2; layer = 5 }
draw Graph { name = "gA"; graph = "ga"; nodeColor = #3b82f6; nodeRadius = 15; labels = true; interactive = false; showWeights = false; layer = 10 }
draw Graph { name = "gB"; graph = "gb"; nodeColor = #f59e0b; nodeRadius = 15; labels = true; interactive = false; showWeights = false; layer = 11 }
draw Graph { name = "gR"; graph = "gr"; nodeColor = #22c55e; nodeRadius = 15; labels = true; interactive = false; showWeights = false; layer = 12 }
draw Text { name = "far"; pos = (7.7, 1.3); text = far; size = 1; align = right }
draw Text { name = "dots"; pos = (7.9, 0); text = "…"; size = 1.3; align = right }

new UI { name = "sO"; type = select; label = "действие"; variable = op; options = ("add", "mul", "sub", "div"); labels = ("a + b", "a · b", "a − b", "a : b"); default = "add" }
new UI { name = "sA"; type = slider; label = "a"; variable = a; min = 0; max = 9; step = 1; default = 4 }
new UI { name = "sB"; type = slider; label = "b"; variable = b; min = 0; max = 9; step = 1; default = 7 }

// ---- Логика ----
string op = "add"; float a = 4; float b = 7;
new UI { type = select; label = "входит ли 0 в натуральные"; variable = includeZero; options = (0,1); labels = ("Начинаются с 1", "Включают 0"); default = 0 }
float includeZero = 0; float key = -1; float r = 0; string far = ""; string info = "";

Function px(n) { return -7.4 + 0.75 * (n - 1); }
Function num(q) { if (q < 0) { return "−" + format(-q, 0); } return format(q, 0); }

Update {
  if (op == "add") { r = a + b; }
  if (op == "mul") { r = a * b; }
  if (op == "sub") { r = a - b; }
  float undefinedOp = 0; if (op == "div") { if (b == 0) { undefinedOp = 1; r = 0; } else { r = a / b; } }
  string sym = " + "; if (op == "mul") { sym = " · "; } if (op == "sub") { sym = " − "; } if (op == "div") { sym = " : "; }
  float nat = 0; if (r >= 1-includeZero && r == floor(r) && undefinedOp == 0) { nat = 1; }
  float nk = a * 1000 + b * 10 + includeZero*100000; if (op == "mul") { nk = nk + 1; } if (op == "sub") { nk = nk + 2; } if (op == "div") { nk = nk + 3; }
  if (nk != key) {
    key = nk;
    gc = newGraph(); ga = newGraph(); gb = newGraph(); gr = newGraph();
    repeat (20+includeZero) { float tick = i+1-includeZero; addNode(gc,"n"+format(tick,0),[px(tick),0],format(tick,0)); if(i>0){addEdge(gc,"n"+format(tick-1,0),"n"+format(tick,0));} }
    if (a >= 1-includeZero) { addNode(ga, "a", [px(a), 0], format(a, 0)); }
    if (b >= 1-includeZero) { addNode(gb, "b", [px(b), 0], format(b, 0)); }
    if (nat == 1 && r <= 20) { addNode(gr, "r", [px(r), 0], format(r, 0)); }
  }
  far = ""; if (nat == 1 && r > 20) { far = "результат " + format(r, 0) + " →"; }

  if(includeZero == 1) { info = "Соглашение: натуральные числа 0, 1, 2, …; нуль входит."; }
  else { info = "Соглашение: натуральные числа 1, 2, 3, …; нуль не входит."; }
  if(undefinedOp == 1) { info = info + " Деление на нуль не определено."; }
  else {
    string ans = num(r); if(r != floor(r)) { ans=format(a,0)+"/"+format(b,0); }
    info = info + " " + format(a,0)+sym+format(b,0)+" = "+ans+".";
    if(nat == 1) { info=info+" Результат принадлежит выбранному множеству."; }
    else { info=info+" Результат не входит в выбранное множество."; }
    if(a < 1-includeZero || b < 1-includeZero) { info=info+" В этом случае среди операндов есть число вне выбранного множества."; }
  }
}
]
