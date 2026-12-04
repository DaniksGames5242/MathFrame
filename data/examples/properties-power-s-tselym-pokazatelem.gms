[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float a = -2; float m = -2; float n = 3; float ok = 1;
string info = "";
func f(x) = 0;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (-2, 0); dynamic = false; collision = false; color = #f59e0b; active = ok > 0.5 }
new UI { type = slider; label = "целое основание a"; variable = a; min = -2; max = 2; step = 1; default = -2 }
new UI { type = slider; label = "показатель m"; variable = m; min = -3; max = 3; step = 1; default = -2 }
new UI { type = slider; label = "показатель n"; variable = n; min = -3; max = 3; step = 1; default = 3 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
ok = 0;
if (a == 0 && (m <= 0 || n <= 0)) { info = "Произведение не определено: при a = 0 один из показателей не положителен."; }
else {
  float lhs = pow(a,m)*pow(a,n); float rhs = pow(a,m+n);
  ok = 1; P.pos.x = rhs;
  info = "При m = " + num(m, 0) + ", n = " + num(n, 0) + " имеем m + n = " + num(m+n, 0) + ". Произведение ≈ " + num(lhs, 3) + ", степень суммы показателей ≈ " + num(rhs, 3) + ".";
}
}
]
