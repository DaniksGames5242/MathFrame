[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed; drag smoothing = 0;
float factor = 1;
float a = 1; float b = -2; string info = "";
func f(x) = a * x + b;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "R1"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = abs(a) > 0.05 }
new UI { type = slider; label = "коэффициент a"; variable = a; min = -3; max = 3; step = 0.1; default = 1 }
new UI { type = slider; label = "константа b"; variable = b; min = -6; max = 6; step = 0.1; default = -2 }
new UI { type = select; label = "умножить обе части"; variable = factor; options = (1, 2, -2, 0); labels = ("Без умножения", "Положительный множитель +2", "Отрицательный множитель −2", "Нулевой множитель"); default = 1 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  if (abs(a) > 0.05) {
    float x1 = -b / a;
    R1.pos.x = x1; R1.pos.y = 0;
    string dir = ""; if (a > 0) { dir = "x > " + num(x1, 2); } else { dir = "x < " + num(x1, 2); }
    info = "Неравенство: " + format(a, 1) + "x " + (b >= 0 ? "+ " : "− ") + format(abs(b), 1) + " > 0. Граница x = " + num(x1, 2) + " не входит в ответ. Решение: **" + dir + "**.";
  } else {
    info = "При a = 0 остаётся числовое неравенство b > 0: подходят все действительные x, если b > 0, иначе решений нет."; if (b > 0) { info = info + " При данном b подходят все x."; } else { info = info + " При данном b решений нет."; }
  }
  if (factor == 0) { info = info + " После умножения: 0 > 0. Исходная проверка теряется: обратное деление на нуль невозможно."; }
  if (factor != 0 && factor != 1) {
    string cmp = " > 0"; if (factor < 0) { cmp = " < 0"; }
    float bb = factor*b;
    string rhs = " + " + num(bb,1); if (bb < 0) { rhs = " − " + num(-bb,1); }
    info = info + " После умножения на " + num(factor,0) + ": " + num(factor*a,1) + "x" + rhs + cmp + ". Получаем то же множество решений: преобразование обратимо.";
  }
}
]
