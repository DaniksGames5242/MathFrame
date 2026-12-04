[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float x = 1; float a = 1; float b = 0; string info = "";
func f(x) = a * x * x + b;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "a"; variable = a; min = 0.1; max = 2; step = 0.1; default = 1 }
new UI { type = slider; label = "b"; variable = b; min = -5; max = 5; step = 0.5; default = 0 }
new Point { name = "P"; pos = (1, 1); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "аргумент x"; variable = x; min = -3; max = 3; step = 0.5; default = 1 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  float y = f(x);
  P.pos.x = x; P.pos.y = y;
  info = "y = " + num(a, 1) + "x²" + (b < 0 ? " − " + num(-b, 1) : " + " + num(b, 1)) + ". При x = " + num(x, 1) + " получаем y = " + num(y, 1) + ", отметка (" + num(x, 1) + "; " + num(y, 1) + ").";
}
]
