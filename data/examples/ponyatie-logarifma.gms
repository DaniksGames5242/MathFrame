[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 2; float t = 2; float ok = 0;
string info = "";
func f(x) = a > 0 && a != 1 ? pow(a,x) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #f59e0b; thickness = 3 }
func g(x) = x > 0 && a > 0 && a != 1 ? log(x)/log(a) : sqrt(-1);
 draw Function { name = "g1"; f = "g"; xmin = -12; xmax = 12; segments = 1200; grid = false; color = #3b82f6; thickness = 3 }
func d(x) = x;
 draw Function { name = "g2"; f = "d"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #9ca3af; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b ; active = ok > 0.5 }
new Point { name = "Q"; pos = (0, 0); dynamic = false; collision = false; color = #22c55e; active = ok > 0.5 }
new UI { type = slider; label = "основание a"; variable = a; min = -1; max = 4; step = 0.5; default = 2 }
new UI { type = slider; label = "показатель t"; variable = t; min = -2; max = 2; step = 1; default = 2 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

ok = 0;
if (a <= 0 || a == 1) { info = "Обратная логарифмическая функция не определена для такого основания."; }
else {
  float y = pow(a,t); P.pos.x = t; P.pos.y = y; Q.pos.x = y; Q.pos.y = t; ok = 1;
  info = "Показательная точка (" + num(t,0) + "; " + num(y,3) + ") зеркальна логарифмической (" + num(y,3) + "; " + num(t,0) + ") относительно y = x. Степень и логарифм меняются входом и выходом.";
}
}
]
