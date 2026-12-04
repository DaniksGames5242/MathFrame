[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float a = 8; float n = 3; float valid = 1;
string info = "";
func f(x) = pow(x, n);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (2, 8); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (-2, 8); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "показатель n"; variable = n; min = 2; max = 5; step = 1; default = 3 }
new UI { type = slider; label = "подкоренное число a"; variable = a; min = -8; max = 8; step = 1; default = 8 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
float even = n - 2*floor(n/2);
float x = pow(abs(a), 1/n);
if (a < 0) { x = -x; }
P.active = a >= 0 || even != 0;
P.pos.x = x; P.pos.y = a;
Q.active = a > 0 && even == 0; Q.pos.x = -x; Q.pos.y = a;
if (a < 0 && even == 0) {
  info = "При чётном n = " + num(n, 0) + " и a = " + num(a, 0) + " действительных решений xⁿ = a нет.";
} else {
  if (a > 0 && even == 0) {
    info = "Уравнение xⁿ = a имеет два корня x ≈ ±" + num(x, 3) + ". Знак ⁿ√a обозначает только неотрицательный: " + num(x, 3) + " (округлено при необходимости).";
  } else {
    info = "Единственное решение xⁿ = a при n = " + num(n, 0) + ", a = " + num(a, 0) + ": x ≈ " + num(x, 3) + ".";
  }
}
}
]
