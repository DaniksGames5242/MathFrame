[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float b = 1;
string info = "";
func f(x) = abs(sin(b*x)) > 0.13 ? cos(b*x)/sin(b*x) : sqrt(-1);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1.571, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "коэффициент b"; variable = b; min = 1; max = 3; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.pos.x = 3.141592653589793/(2*b);
float T = 3.141592653589793/b;
info = "Котангенс убывает между полюсами bx = πk; первый положительный полюс x ≈ " + num(T,3) + ". Основной период ≈ " + num(T,3) + "; отмеченный нуль x ≈ " + num(P.pos.x,3) + ". Ветви разделены разрывами.";

}
]
