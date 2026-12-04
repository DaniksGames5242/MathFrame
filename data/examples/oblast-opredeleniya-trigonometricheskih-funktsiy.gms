[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
string fn = "sin"; float d = 0;
string info = "";
func f(x) = fn == "sin" ? sin(x) : (fn == "cos" ? cos(x) : (fn == "tan" ? (abs(cos(x)) > 0.13 ? tan(x) : sqrt(-1)) : (abs(sin(x)) > 0.13 ? cos(x)/sin(x) : sqrt(-1))));
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = select; label = "функция"; variable = fn; options = ("sin", "cos", "tan", "cot"); labels = ("sin x", "cos x", "tg x", "ctg x"); default = "sin" }
new UI { type = slider; label = "угол в градусах"; variable = d; min = -180; max = 180; step = 15; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {
float t = d * 3.141592653589793 / 180;
float cs = cos(t); float sn = sin(t);
float valid = 1; float v = sn; string name = "sin";
if (fn == "cos") { v = cs; name = "cos"; }
if (fn == "tan") { name = "tg"; if (abs(cs) < 0.000001) { valid = 0; } else { v = sn/cs; } }
if (fn == "cot") { name = "ctg"; if (abs(sn) < 0.000001) { valid = 0; } else { v = cs/sn; } }
P.active = valid > 0.5; P.pos.x = t; P.pos.y = v;
string D = "Все действительные аргументы допускаются.";
if (fn == "tan") { D = "Исключены t = π/2 + πk: там cos t = 0."; }
if (fn == "cot") { D = "Исключены t = πk: там sin t = 0."; }
info = name + ". " + D + " При " + num(d,0) + "° значение ";
if (valid < 0.5) { info = info + "не определено."; } else { info = info + "определено."; }
}
]
