[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
string fn = "asin"; float u = 0; float a = 1; float c = 0;
string info = "";
func f(x) = fn=="asin" ? (abs(x/a) <= 1 ? asin(x/a) + c : sqrt(-1)) : (fn=="acos" ? (abs(x/a) <= 1 ? acos(x/a) + c : sqrt(-1)) : (fn=="atan" ? (atan(x/a)+c) : (3.141592653589793/2-atan(x/a)+c)));
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = select; label = "обратная функция"; variable = fn; options = ("asin","acos","atan","acot"); labels = ("arcsin x","arccos x","arctg x","arcctg x"); default = "asin" }
new UI { type = slider; label = "вход u"; variable = u; min = -2; max = 2; step = 0.5; default = 0 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

string name = "arcsin"; string dom = "[" + num(-a,1) + "; " + num(a,1) + "]"; string ran = "[" + num(c-3.141592653589793/2,3) + "; " + num(c+3.141592653589793/2,3) + "]";
if (fn == "acos") { name = "arccos"; ran = "[" + num(c,3) + "; " + num(c+3.141592653589793,3) + "]"; }
if (fn == "atan") { name = "arctg"; dom = "ℝ"; ran = "(" + num(c-3.141592653589793/2,3) + "; " + num(c+3.141592653589793/2,3) + ")"; }
if (fn == "acot") { name = "arcctg"; dom = "ℝ"; ran = "(" + num(c,3) + "; " + num(c+3.141592653589793,3) + ")"; }
P.active = (fn == "atan" || fn == "acot" || abs(u) <= a); P.pos.x = u;
info = name + ": область определения " + dom + "; область значений (границы округлены) " + ran + ". ";
if (P.active) { P.pos.y = f(u); info = info + "При u = " + num(u,1) + " значение ≈ " + num(P.pos.y,3) + " рад."; }
else { info = info + "При u = " + num(u,1) + " значение не определено."; }

}
]
