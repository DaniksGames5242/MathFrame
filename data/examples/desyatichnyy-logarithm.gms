[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float n = 0;
string info = "";
func f(x) = x > 0 ? log(x)/log(10) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "показатель n в 10ⁿ"; variable = n; min = -3; max = 3; step = 1; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float v = pow(10,n); P.active = v <= 8; P.pos.x = v; P.pos.y = n;
info = "10ⁿ при n = " + num(n,0) + " равно " + num(v,3) + ". Поэтому lg(" + num(v,3) + ") = " + num(n,0) + ". Аргумент всегда положителен.";
if (v > 8) { info = info + " Точка результата правее видимой области графика."; }

}
]
