[
description = "{info}"
field width = 17; field height = 18;
camera type = fixed; drag smoothing = 0;
string fn = "sin"; float b = 1;
string info = "";
func f(x) = fn == "sin" ? sin(b*x) : (fn == "cos" ? cos(b*x) : (fn == "tan" ? (abs(cos(b*x)) > 0.13 ? tan(b*x) : sqrt(-1)) : (abs(sin(b*x)) > 0.13 ? cos(b*x)/sin(b*x) : sqrt(-1))));
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 1200; grid = true; color = #3b82f6; thickness = 3 }

new UI { type = select; label = "функция"; variable = fn; options = ("sin", "cos", "tan", "cot"); labels = ("sin x", "cos x", "tg x", "ctg x"); default = "sin" }
new UI { type = slider; label = "коэффициент b"; variable = b; min = 1; max = 3; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

string msg = "sin: координата по вертикали. Диапазон [−1; 1].";
float period = 2 * 3.141592653589793 / b;
if (fn == "cos") { msg = "cos: координата по горизонтали. Диапазон [−1; 1]."; }
if (fn == "tan") { msg = "tg: вертикальные асимптоты при bx = π/2 + πk. Область значений — все действительные числа."; period = 3.141592653589793 / b; }
if (fn == "cot") { msg = "ctg: вертикальные асимптоты при bx = πk. Область значений — все действительные числа."; period = 3.141592653589793 / b; }
info = msg + " Основной период ≈ " + num(period,3) + ". Для tg и ctg ветви вблизи полюсов показаны раздельно, без соединения через асимптоту.";

}
]
