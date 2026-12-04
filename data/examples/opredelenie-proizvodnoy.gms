[
description = "{info}"
field width = 8; field height = 10;
camera type = fixed; drag smoothing = 0;
float x0 = 1; float h = 1.5; string info = "";
func f(x) = 0.3 * x * x;
Function sec(x) { return f(x0) + (0.6*x0+0.3*h) * (x - x0); }
draw Function { name = "gf"; f = "f"; xmin = -4; xmax = 4; grid = true; color = #3b82f6; thickness = 3 }
draw Function { name = "gs"; f = "sec"; xmin = -4; xmax = 4; color = #f59e0b; thickness = 2 }
new Point { name = "R1"; pos = (1, 0.3); dynamic = false; collision = false; color = #22c55e; active = true }
new Point { name = "R2"; pos = (2.5, 1.875); dynamic = false; collision = false; color = #22c55e; active = abs(h) > 0.000001 }
new UI { type = slider; label = "приращение h"; variable = h; min = -3; max = 3; step = 0.05; default = 1.5 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  R1.pos.x = x0; R1.pos.y = f(x0);
  R2.pos.x = x0+h; R2.pos.y = f(x0+h);
  if (abs(h) < 0.000001) {
    info = "h = 0: разностное отношение не определено (0/0). Оранжевая — предельная касательная; f′(1) = 0,6.";
  } else {
    info = "h = " + num(h,2) + ". Наклон секущей = 0,6 + 0,3h ≈ " + num(0.6+0.3*h,3) + ". При h → 0 с обеих сторон получаем f′(1) = 0,6.";
  }
}
]
