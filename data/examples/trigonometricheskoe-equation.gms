[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 0.5;
string info = "";
func f(x) = sin(x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
func g(x) = a;
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #f59e0b; thickness = 3 }
new Point { name = "P"; pos = (0.52, 0.5); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (2.62, 0.5); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "уровень a"; variable = a; min = -1.5; max = 1.5; step = 0.5; default = 0.5 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.active = abs(a) <= 1; Q.active = abs(a) < 1;
P.pos.y = a; Q.pos.y = a;
if (abs(a) > 1) { info = "|a| > 1: значение синуса не выходит за [−1; 1], решений нет."; }
else {
  float alpha = asin(a); P.pos.x = alpha; Q.pos.x = 3.141592653589793 - alpha;
  if (a == 1) { info = "a = 1: одна серия x = π/2 + 2πk, k ∈ ℤ. Прямая касается вершины синусоиды."; }
  else {
    if (a == -1) { info = "a = −1: одна серия x = −π/2 + 2πk, k ∈ ℤ. Прямая касается нижней точки синусоиды."; }
    else { info = "Две серии: x = α + 2πk или x = π − α + 2πk, где α = arcsin(a) ≈ " + num(alpha,3) + ", k ∈ ℤ."; }
  }
}
}
]
