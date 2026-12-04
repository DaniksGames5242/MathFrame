[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
float t = 0;
string info = "";
func f(x) = x * x - 4;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, -4); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "кандидат x"; variable = t; min = -3; max = 3; step = 0.5; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
float y = f(t);
P.pos.x = t; P.pos.y = y;
string status = "не является корнем"; if (y == 0) { status = "является корнем"; }
info = "При x = " + num(t, 1) + " выражение x² − 4 = " + num(y, 2) + ". Выбранный x " + status + " уравнения x² − 4 = 0.";
}
]
