[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float r = 2; float t = 0;
string info = "";
func f(x) = (x-r)*(x+1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, -2); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "число r в множителе x − r"; variable = r; min = -3; max = 3; step = 1; default = 2 }
new UI { type = slider; label = "проверяемое значение x"; variable = t; min = -3; max = 3; step = 1; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float v = f(t); P.pos.x = t; P.pos.y = v;
string note = "не является корнем"; if (v == 0) { note = "является корнем"; }
info = "P(x) = (x" + term(-r,0) + ")(x + 1). P(" + num(t,0) + ") = " + num(v,0) + ", значит x = " + num(t,0) + " " + note + ".";

}
]
