[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float b = 2; float x = 4; float ok = 0;
string info = "";
func f(x) = 0;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new Point { name = "Q"; pos = (0, 1); dynamic = false; collision = false; color = #22c55e; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "новое основание b"; variable = b; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "аргумент x"; variable = x; min = -1; max = 8; step = 0.5; default = 4 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0 || a == 1 || b <= 0 || b == 1) { info = "Оба основания должны быть положительными и отличными от 1."; }
else {
  if (x <= 0) { info = "Аргумент x должен быть положительным."; }
  else {
    float l = log(x)/log(a); float p = log(x)/log(b); float q = log(a)/log(b);
    ok = 1; P.pos.x = l; Q.pos.x = p/q;
    info = "logₐ x ≈ " + num(l,3) + ". При новом основании b = " + num(b,1) + ": logᵦ x ≈ " + num(p,3) + ", logᵦ a ≈ " + num(q,3) + "; их частное ≈ " + num(p/q,3) + ".";
  }
}
}
]
