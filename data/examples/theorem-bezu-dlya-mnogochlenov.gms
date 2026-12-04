[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 0;
string info = "";
func f(x) = x*x*x - 2*x + 1;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 1); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "делитель x − a"; variable = a; min = -3; max = 3; step = 1; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float r = f(a); P.pos.x = a; P.pos.y = r;
info = "Теорема Безу: остаток при делении на (x" + term(-a,0) + ") равен P(" + num(a,0) + ") = " + num(r,0) + ".";
if (r == 0) { info = info + " Делитель является множителем P(x)."; } else { info = info + " Деления нацело нет."; }

}
]
