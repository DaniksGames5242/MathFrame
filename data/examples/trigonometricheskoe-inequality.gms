[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float w = 1; float b = 0.5;
string info = "";
func f(x) = sin(w*x)-b;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
func sel(x) = sin(w*x)>b ? sin(w*x)-b : sqrt(-1);
 draw Function { name = "g1"; f = "sel"; xmin = -12; xmax = 12; segments = 1200; grid = false; color = #22c55e; thickness = 3 }
new Point { name = "P"; pos = (0.52, 0); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (2.62, 0); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "коэффициент w"; variable = w; min = 1; max = 3; step = 1; default = 1 }
new UI { type = slider; label = "порог b"; variable = b; min = -1.5; max = 1.5; step = 0.5; default = 0.5 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.active = abs(b) < 1; Q.active = P.active;
if (b >= 1) { info = "Порог b ≥ 1: sin(wx) > b невозможно. Решений нет."; }
else {
  if (b < -1) { info = "Порог b < −1: подходят все действительные x."; }
  else {
    if (b == -1) { info = "При b = −1 подходят все x, кроме wx = −π/2 + 2πk: там равенство, а не строгий знак >."; }
    else {
      float t = asin(b); P.pos.x = t/w; Q.pos.x = (3.141592653589793-t)/w;
      info = "Решение: (α + 2πk)/w < x < (π − α + 2πk)/w, α = arcsin(b), k ∈ ℤ. При k = 0 границы приблизительно (" + num(P.pos.x,3) + "; " + num(Q.pos.x,3) + "). Концы не входят.";
    }
  }
}
}
]
