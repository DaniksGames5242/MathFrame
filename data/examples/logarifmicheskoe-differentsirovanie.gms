[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float x0 = 1; float ok = 0;
string info = "";
func f(x) = x > 0 ? pow(x,x) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1, 1); dynamic = false; collision = false; color = #f59e0b; active = ok > 0.5 }
new UI { type = slider; label = "точка x₀"; variable = x0; min = -1; max = 2; step = 0.5; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (x0 <= 0) { info = "Этот действительный способ задаёт xˣ только при x>0. При x₀ ≤ 0 логарифмическое дифференцирование не применяется."; }
else {
  ok = 1; P.pos.x = x0; P.pos.y = f(x0);
  info = "ln f = x ln x; f′/f = ln x + 1. При x₀ = " + num(x0,1) + ": f(x₀) ≈ " + num(f(x0),3) + ", множитель ln x₀ + 1 ≈ " + num(log(x0)+1,3) + ", f′(x₀) ≈ " + num(f(x0)*(log(x0)+1),3) + ".";
}
}
]
