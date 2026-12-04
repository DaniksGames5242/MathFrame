[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float C = 0;
string info = "";
func f(x) = sin(x)*sin(x)-sin(x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
func g(x) = C;
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #f59e0b; thickness = 3 }

new UI { type = slider; label = "правая часть C"; variable = C; min = -1; max = 3; step = 1; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float D = 1+4*C;
if (D < 0) { info = "t = sin x. Уравнение t² − t − C = 0 не имеет действительных корней: D < 0."; }
else {
  float t1 = (1-sqrt(D))/2; float t2 = (1+sqrt(D))/2;
  string s1 = "отброшен"; string s2 = "отброшен";
  if (abs(t1) <= 1) { s1 = "допустим"; } if (abs(t2) <= 1) { s2 = "допустим"; }
  info = "t = sin x ∈ [−1; 1]. Корни t₁ ≈ " + num(t1,3) + " (" + s1 + "), t₂ ≈ " + num(t2,3) + " (" + s2 + "). Для допустимых t решаем sin x = t.";
}
}
]
