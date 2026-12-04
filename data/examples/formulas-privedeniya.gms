[
description = "{info}"
field width = 14; field height = 6;
camera type = fixed;
float a = 1; string info = "";
func f(x) = -sin(x);
func g(x) = sin(pi + x);
draw Function { name = "gf"; f = "f"; xmin = -6.29; xmax = 6.29; grid = true; color = #f59e0b; thickness = 5 }
draw Function { name = "gg"; f = "g"; xmin = -6.29; xmax = 6.29; color = #3b82f6; thickness = 2 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #22c55e }
float dg = 30;
new UI { type = slider; label = "α в градусах"; variable = dg; min = -180; max = 180; step = 1; default = 30 }
Function num(x, d) { if (x < -0.00001) { return "−" + format(-x, d); } return format(abs(x), d); }
Update {
  a = dg * pi / 180; P.pos.x = a; P.pos.y = g(a);
  info = "При α = " + num(dg, 0) + "°: −sin α = " + num(f(a),3) + ", sin(π + α) = " + num(g(a),3) + ". Половина оборота меняет знак ординаты.";
}
]
