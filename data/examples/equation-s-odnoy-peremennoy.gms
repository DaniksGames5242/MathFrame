[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed; drag smoothing = 0;
float a = 2; float b = -4; string info = "";
func f(x) = a * x + b;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "R1"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = a != 0 }
new UI { type = slider; label = "a"; variable = a; min = -5; max = 5; step = 0.1; default = 2 }
new UI { type = slider; label = "b"; variable = b; min = -8; max = 8; step = 0.1; default = -4 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  if (a == 0) {
    if (b == 0) { info = "Равенство 0 = 0 верно при любом x. Решение — все действительные числа."; }
    else { info = "При a = 0 остаётся " + num(b, 1) + " = 0. Это неверно, решений нет."; }
  } else {
    float x = -b / a; R1.pos.x = x; R1.pos.y = 0;
    info = "Уравнение ax + b = 0 при a = " + num(a, 1) + ", b = " + num(b, 1) + ". Единственный корень x ≈ " + num(x, 2) + ".";
  }
}
]
