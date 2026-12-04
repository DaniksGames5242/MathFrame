[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float h = 0; float c = 0; float ok = 0;
string info = "";
func f(x) = x > h && a > 0 && a != 1 ? log(x-h)/log(a) + c : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "горизонтальный сдвиг h"; variable = h; min = -3; max = 3; step = 1; default = 0 }
new UI { type = slider; label = "вертикальный сдвиг c"; variable = c; min = -2; max = 2; step = 1; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0 || a == 1) { info = "Такое основание недопустимо: логарифмической функции нет."; }
else {
  ok = 1; P.pos.x = h+1; P.pos.y = c;
  info = "y = logₐ(x−h)+c. Область определения: x > " + num(h,0) + ". Область значений: ℝ. Опорная точка (" + num(h+1,0) + "; " + num(c,0) + ").";
}
}
]
