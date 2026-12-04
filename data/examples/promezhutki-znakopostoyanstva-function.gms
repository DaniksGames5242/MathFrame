[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float a = 1.5; float b = 2; string info = "";
func f(x) = (x - a) * (x + b);
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "a"; variable = a; min = -2; max = 4; step = 0.1; default = 1.5 }
new UI { type = slider; label = "b"; variable = b; min = 0.5; max = 5; step = 0.1; default = 2 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  float lo = min(a, -b); float hi = max(a, -b);
  if (abs(hi - lo) < 0.00001) {
    info = "Единственный нуль x = " + num(lo, 1) + ". Функция положительна при всех остальных x; знак в нуле не меняется.";
  } else {
    info = "Функция положительна на (−∞; " + num(lo, 1) + ") и (" + num(hi, 1) + "; +∞), отрицательна на (" + num(lo, 1) + "; " + num(hi, 1) + "). В концах интервалов, где x = " + num(lo, 1) + " или x = " + num(hi, 1) + ", значение равно нулю.";
  }
}
]
