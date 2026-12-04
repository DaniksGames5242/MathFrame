[
description = "{info}"
field width = 12; field height = 10;
camera type = fixed;
float p = 2; float eps = 0.2; string info = "";
func f(x) = 1 / pow(x, p);
draw Function { name = "gr"; f = "f"; xmin = 0.02; xmax = 6; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "B"; pos = (0.2, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "показатель p"; variable = p; min = 0.2; max = 3; step = 0.1; default = 2 }
new UI { type = slider; label = "нижний предел ε"; variable = eps; min = 0.01; max = 0.9; step = 0.01; default = 0.2 }
Update {
  B.pos.x = eps; B.pos.y = min(f(eps), 4);
  float I = -log(eps); string method = "−ln ε";
  if (abs(p - 1) > 0.00000001) { I = (1 - pow(eps, 1 - p)) / (1 - p); method = "(1 − ε^(1−p))/(1−p)"; }
  string tr = "площадь неограниченно растёт — интеграл расходится";
  if (p < 0.99999999) { tr = "интеграл сходится к " + format(1 / (1 - p), 3); }
  info = "**Несобственный интеграл второго рода**: f(x) = x⁻ᵖ неограничена при x → 0⁺. При p = " + format(p, 1) + ", ε = " + format(eps, 2) + " частичный интеграл = " + method + " ≈ " + format(I, 3) + ". При ε → 0⁺ для p = " + format(p, 1) + " " + tr + ".";
}
]
