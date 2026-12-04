[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float d = 60; float h = 0; float hflag = 0;
string info = "";
func f(x) = cos(x-h);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 220; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1.05, 0.5); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (-1.05, 0.5); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "угол d (градусы)"; variable = d; min = 0; max = 180; step = 15; default = 60 }
new UI { type = slider; label = "горизонтальный сдвиг h=π/2 (0 — нет, 1 — да)"; variable = hflag; min = 0; max = 1; step = 1; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float t = d * 3.141592653589793 / 180; h = hflag * 3.141592653589793 / 2;
float p = cos(t-h); float q = cos(-t-h);
P.pos.x = t; P.pos.y = p; Q.pos.x = -t; Q.pos.y = q;
string state = "Значения равны."; if (abs(p-q)>0.000001) { state = "Значения различаются: сдвиг нарушил чётность."; }
info = "f(" + num(d,0) + "°) ≈ " + num(p,3) + ", f(" + num(-d,0) + "°) ≈ " + num(q,3) + ". " + state;
}
]
