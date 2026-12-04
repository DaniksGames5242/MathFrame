[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float k = 1; float N = 6; string info = "";
func f(x) = exp(-k * x);
draw Function { name = "gr"; f = "f"; xmin = 0; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "B"; pos = (6, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "коэффициент k"; variable = k; min = 0; max = 2; step = 0.1; default = 1 }
new UI { type = slider; label = "верхний предел N"; variable = N; min = 1; max = 10; step = 0.5; default = 6 }
Update {
  B.pos.x = N; B.pos.y = f(N);
  float I = N;
  if (k > 0) { I = (1 - exp(-k * N))/k; }
  info = "**Несобственный интеграл по бесконечному промежутку.** Частичный интеграл ∫₀ᴺ e⁻ᵏˣ dx ≈ " + format(I, 3) + " при N = " + format(N, 1) + ", k = " + format(k, 1) + ".";
  if (k > 0) { info = info + " При N → ∞ он стремится к 1/k = " + format(1/k, 3) + " — интеграл сходится."; }
  else { info = info + " При k = 0 функция равна 1, частичная площадь равна N. При N → ∞ интеграл расходится."; }
}
]
