[
description = "{info}"
field width = 17; field height = 20;
camera type = fixed; drag smoothing = 0;
float t0 = 2; float h = 1;
string info = "";
func f(x) = x >= 0 ? x*x : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
func sec(x) = t0*t0 + (2*t0+h)*(x-t0);
 draw Function { name = "g1"; f = "sec"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #f59e0b; thickness = 3 }
func tan(x) = t0*t0 + (2*t0)*(x-t0);
 draw Function { name = "g2"; f = "tan"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #22c55e; thickness = 3 }
new Point { name = "P"; pos = (2, 4); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (3, 9); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "момент t₀, с"; variable = t0; min = 0.5; max = 2; step = 0.5; default = 2 }
new UI { type = slider; label = "интервал h, с"; variable = h; min = 0.1; max = 1; step = 0.1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.pos.x = t0; P.pos.y = t0*t0;
Q.pos.x = t0+h; Q.pos.y = (t0+h)*(t0+h);
info = "Координата s(t)=t² м. Средняя скорость на [t₀; t₀+h] = " + num(2*t0+h,2) + " м/с; мгновенная в t₀ = " + num(2*t0,2) + " м/с. Оранжевая — секущая, зелёная — касательная.";

}
]
