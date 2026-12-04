[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed; drag smoothing = 0;
float a = -1; float b = 2; float c = 1; string info = "";
func f(x) = (x - a) * (x - b) * (x * x + c);
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "a"; variable = a; min = -3; max = 3; step = 0.1; default = -1 }
new UI { type = slider; label = "b"; variable = b; min = -3; max = 3; step = 0.1; default = 2 }
new UI { type = slider; label = "c"; variable = c; min = -4; max = 4; step = 1; default = 1 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Function mi(x, d) { if (x < 0) { return "+ " + format(-x, d); } return "− " + format(x, d); }
Update {
  string note = "Два линейных множителя уже записаны: (x " + mi(a,1) + ") и (x " + mi(b,1) + "). ";
  if (c > 0) { info = note + "Фактор x² + " + num(c,0) + " неприводим над действительными числами: его дискриминант −4c < 0."; }
  if (c == 0) { info = note + "Фактор x² = x·x: нуль даёт два одинаковых линейных множителя."; }
  if (c < 0) { float d = sqrt(-c); info = note + "Фактор x² − " + num(-c,0) + " раскладывается на (x − √" + num(-c,0) + ")(x + √" + num(-c,0) + "). Корни приблизительно ±" + num(d,3) + "."; }
}
]
