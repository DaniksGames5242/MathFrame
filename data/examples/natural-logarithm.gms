[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float t = 0;
string info = "";
func f(x) = x > 0 ? log(x) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "показатель t в eᵗ"; variable = t; min = -2; max = 2; step = 1; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float v = exp(t); P.pos.x = v; P.pos.y = log(v);
info = "eᵗ при t = " + num(t,0) + " приблизительно " + num(v,3) + ". Точное равенство ln(eᵗ) = t даёт значение " + num(t,0) + ".";

}
]
