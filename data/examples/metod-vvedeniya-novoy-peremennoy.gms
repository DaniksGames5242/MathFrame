[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float p = -5; float q = 4; float ok1 = 0; float ok2 = 0;
string info = "";
func f(x) = pow(2,2*x)+p*pow(2,x)+q;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = ok1 > 0.5 }
new Point { name = "Q"; pos = (2, 0); dynamic = false; collision = false; color = #22c55e; active = ok2 > 0.5 }
new UI { type = slider; label = "коэффициент p"; variable = p; min = -6; max = 6; step = 1; default = -5 }
new UI { type = slider; label = "свободный член q"; variable = q; min = -6; max = 6; step = 1; default = 4 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok1 = 0; ok2 = 0;
float D = p*p-4*q;
if (D < 0) { info = "t = 2ˣ > 0. D < 0: у квадратного уравнения нет действительных корней."; }
else {
  float t1 = (-p-sqrt(D))/2; float t2 = (-p+sqrt(D))/2;
  string r = ""; string s = ""; string z = "";
  if (t1 > 0) { ok1 = 1; P.pos.x = log(t1)/log(2); r = "x ≈ " + num(P.pos.x,3); }
  if (D > 0 && t2 > 0) { ok2 = 1; Q.pos.x = log(t2)/log(2); if (r != "") { r = r + "; "; } r = r + "x ≈ " + num(Q.pos.x,3); }
  if (D == 0) { s = "двойной корень t ≈ " + num(t1,3); }
  else { s = "t₁ ≈ " + num(t1,3) + ", t₂ ≈ " + num(t2,3); }
  if (r == "") { z = "Нет положительных t: действительных решений нет."; }
  else { z = "Берём только t > 0. После обратной подстановки: " + r + "."; }
  info = "t = 2ˣ > 0. " + s + ". " + z;
}
}
]
