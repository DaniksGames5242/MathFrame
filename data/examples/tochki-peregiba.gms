[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
string k = "cube"; float x0 = 0;
string info = "";
func f(x) = k == "cube" ? x*x*x : x*x*x*x;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = select; label = "сравнить"; variable = k; options = ("cube","four"); labels = ("x³","x⁴"); default = "cube" }
new UI { type = slider; label = "точка x₀"; variable = x0; min = -1; max = 1; step = 0.5; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

P.pos.x = x0; P.pos.y = f(x0);
if (k == "cube") { info = "x³: f″(x₀) = " + num(6*x0,2) + ". У нуля знак f″ меняется с минуса на плюс. (0; 0) — точка перегиба."; }
else { info = "x⁴: f″(x₀) = " + num(12*x0*x0,2) + ". f″(0)=0, но f″ ≥ 0 с обеих сторон. Ноль не точка перегиба."; }

}
]
