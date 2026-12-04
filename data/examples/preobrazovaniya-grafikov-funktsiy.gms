[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed;
float h = 0; float k = 1;
string info = "";
func f(x) = x * x;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #f59e0b; thickness = 3 }
func g(x) = k * (x - h) * (x - h);
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; grid = false; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1, 1); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (1, 1); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "сдвиг h"; variable = h; min = -3; max = 3; step = 0.5; default = 0 }
new UI { type = slider; label = "масштаб k"; variable = k; min = 0.5; max = 3; step = 0.5; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
Q.pos.x = 1 + h; Q.pos.y = k;
string motion = "высота не меняется"; if (k > 1) { motion = "растяжение по вертикали"; } if (k < 1) { motion = "сжатие по вертикали"; }
info = "Из точки (1; 1) на y = x² получается (" + num(1 + h, 1) + "; " + num(k, 1) + "): сдвиг по x на " + num(h, 1) + ", " + motion + ".";
}
]
