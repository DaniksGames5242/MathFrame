[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float x0 = 2; float ok = 0; float x1 = 0;
string info = "";
func f(x) = x*x - 2;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
func t(x) = x0 == 0 ? -2 : x0*x0-2 + 2*x0*(x-x0);
 draw Function { name = "g1"; f = "t"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #f59e0b; thickness = 3 }
new Point { name = "P"; pos = (2, 2); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (1.5, 0); dynamic = false; collision = false; color = #22c55e; active = ok > 0.5 }
new UI { type = slider; label = "начальная точка x₀"; variable = x0; min = -3; max = 3; step = 0.1; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.pos.x = x0; P.pos.y = f(x0); ok = 0;
if (x0 == 0) { info = "При x₀ = 0 имеем f′(0)=0. Касательная горизонтальна и не пересекает Ox: шаг Ньютона не определён."; }
else {
  x1 = x0 - f(x0)/(2*x0); ok = abs(x1) < 8; Q.pos.x = x1;
  float r = sqrt(2); if (x0 < 0) { r = -r; }
  info = "x₁ = x₀ − f(x₀)/f′(x₀) ≈ " + num(x1,3) + ". Расстояния до корня одного знака: до шага ≈ " + num(abs(x0-r),3) + ", после шага ≈ " + num(abs(x1-r),3) + ".";
}
}
]
