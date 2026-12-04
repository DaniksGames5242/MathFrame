[
description = "{info}"
field width = 14; field height = 6;
camera type = fixed;
float a = 1; float b = 0.7; string info = "";
func f(x) = sin(x + b);
func g(x) = sin(x) * cos(b) + cos(x) * sin(b);
draw Function { name = "gf"; f = "f"; xmin = -6.29; xmax = 6.29; grid = true; color = #f59e0b; thickness = 5 }
draw Function { name = "gg"; f = "g"; xmin = -6.29; xmax = 6.29; color = #3b82f6; thickness = 2 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #22c55e }
float ag = 30; float bg = 0;
new UI { type = slider; label = "α в градусах"; variable = ag; min = -180; max = 180; step = 1; default = 30 }
new UI { type = slider; label = "β в градусах"; variable = bg; min = -180; max = 180; step = 1; default = 0 }
Function num(x, d) { if (x < -0.00001) { return "−" + format(-x, d); } return format(abs(x), d); }
Update {
  a = ag * pi / 180; b = bg * pi / 180; P.pos.x = a; P.pos.y = g(a);
  info = "α = " + num(ag, 0) + "°, β = " + num(bg, 0) + "°: левая формула на первом графике = " + num(f(a),3) + ", правая формула на втором графике = " + num(g(a),3) + ". Для синуса суммы оба графика совпадают.";
}
]
