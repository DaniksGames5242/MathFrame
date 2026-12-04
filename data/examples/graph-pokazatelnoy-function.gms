[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float a = 2; float x = 1;
string info = "";
func f(x) = pow(a,x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "V"; pos = (0, 1); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "L"; pos = (-1, 0.5); dynamic = false; collision = false; color = #22c55e }
new Point { name = "R"; pos = (1, 2); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "основание a"; variable = a; min = 0.5; max = 3; step = 0.1; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
L.pos.y = 1/a; R.pos.y = a;
info = "Три точки: (−1; " + num(1/a, 2) + "), (0; 1), (1; " + num(a, 2) + ").";
if (a != 1) { info = info + " График приближается к оси Ox, но не пересекает её."; }
else { info = info + " При a = 1 три точки лежат на горизонтальной прямой y = 1."; }
}
]
