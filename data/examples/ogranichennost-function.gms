[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float a = 1; float modeN = 1; string info = "";
func f(x) = a * x;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3; active = modeN == 2 }
draw Function { name = "shortplot"; f = "f"; xmin = -1; xmax = 1; grid = true; color = #3b82f6; thickness = 3; active = modeN == 1 }
new UI { type = select; label = "область определения"; variable = modeN; options = (1, 2); labels = ("Отрезок от −1 до 1", "Вся числовая прямая"); default = 1 }
new UI { type = slider; label = "a"; variable = a; min = 0.5; max = 3; step = 0.1; default = 1 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  if (modeN == 1) { info = "На отрезке [−1; 1] значения y = ax лежат между " + num(-a,1) + " и " + num(a,1) + "."; } else { info = "На всей числовой прямой y = ax не ограничена ни сверху, ни снизу. Край экрана не является границей."; }
}
]
