[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float ok = 0;
string info = "";
func f(x) = x > 0 && a > 0 && a != 1 ? log(x)/log(a) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new Point { name = "Q"; pos = (2, 1); dynamic = false; collision = false; color = #22c55e; active = ok > 0.5 }
new Point { name = "R"; pos = (0.5, -1); dynamic = false; collision = false; color = #3b82f6; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0 || a == 1) { info = "Для такого основания логарифмического графика нет."; }
else {
  ok = 1; P.pos.x = 1; P.pos.y = 0; Q.pos.x = a; Q.pos.y = 1; R.pos.x = 1/a; R.pos.y = -1;
  info = "Опорные точки: (1; 0), (" + num(a,2) + "; 1), (" + num(1/a,2) + "; −1). График лежит при x > 0; вертикальная асимптота x = 0.";
}
}
]
