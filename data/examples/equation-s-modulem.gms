[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed; drag smoothing = 0;
float a = 1; float b = -2; float c = 1; string info = "";
float act1 = 0; float act2 = 0;
func f(x) = abs(a * x + b) - c;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "R1"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = act1 > 0.5 }
new Point { name = "R2"; pos = (0, 0); dynamic = false; collision = false; color = #f59e0b; active = act2 > 0.5 }
new UI { type = slider; label = "a"; variable = a; min = -3; max = 3; step = 0.1; default = 1 }
new UI { type = slider; label = "b"; variable = b; min = -6; max = 6; step = 0.1; default = -2 }
new UI { type = slider; label = "c"; variable = c; min = -2; max = 5; step = 0.1; default = 1 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  act1 = 0; act2 = 0;
  if (c < 0) { info = "Модуль неотрицателен. При c < 0 решений нет."; }
  else {
    if (a == 0) {
      if (abs(abs(b) - c) < 0.000001) { info = "|b| = c, поэтому подходят все действительные x."; }
      else { info = "При a = 0 и |b| ≠ c решений нет."; }
    } else {
      float p = (c - b) / a; R1.pos.x = p; act1 = 1;
      if (c == 0) { info = "При c = 0 только ax + b = 0. Единственный корень x ≈ " + num(p, 2) + "."; }
      else {
        float q = (-c - b) / a; R2.pos.x = q; act2 = 1;
        info = "Ветви ax + b = ±c. Два корня: x₁ ≈ " + num(min(p, q), 2) + ", x₂ ≈ " + num(max(p, q), 2) + ".";
      }
    }
  }
}
]
