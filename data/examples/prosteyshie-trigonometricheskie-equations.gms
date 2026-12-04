[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float w = 1; float b = 0.5;
string info = "";
func f(x) = cos(w*x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
func g(x) = b;
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #f59e0b; thickness = 3 }
new Point { name = "P"; pos = (1.05, 0.5); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (-1.05, 0.5); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "коэффициент w"; variable = w; min = 1; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "правая часть b"; variable = b; min = -1.5; max = 1.5; step = 0.5; default = 0.5 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.active = abs(b) <= 1; Q.active = abs(b) < 1; P.pos.y = b; Q.pos.y = b;
if (abs(b) > 1) { info = "|b| > 1: косинус не принимает такое значение, решений нет."; }
else {
  float t = acos(b); P.pos.x = t / w; Q.pos.x = -t / w;
  string s = "x = (±θ + 2πk)/w"; if (b == 1) { s = "x = 2πk/w (одна серия)"; } if (b == -1) { s = "x = (π + 2πk)/w (одна серия)"; }
  info = "cos(wx) = b при w = " + num(w,0) + ", b = " + num(b,1) + ": " + s + ", где θ = arccos(b), k ∈ ℤ. Сдвиг между периодами ≈ " + num(2*3.141592653589793/w,3) + ".";
}
}
]
