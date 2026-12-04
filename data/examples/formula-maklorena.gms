[
description = "{info}"
field width = 12; field height = 10;
camera type = fixed; drag smoothing = 0;
float n = 2; float u = 1; string info = "";
func f(x) = cos(x);
func p(x) = approx(x, n);
draw Function { name = "gf"; f = "f"; xmin = -6; xmax = 6; grid = true; thickness = 2 }
draw Function { name = "gp"; f = "p"; xmin = -6; xmax = 6; color = #f59e0b; thickness = 3 }
new UI { type = slider; label = "число членов n"; variable = n; min = 1; max = 6; step = 1; default = 2 }
Function approx(x, m) {
  float s = 0; float term = 1; float k = 0;
  repeat (m) { s = s + term; k = k + 1; term = -term * x * x / ((2 * k - 1) * (2 * k)); }
  return s;
}
new UI { type = slider; label = "точка оценки u"; variable = u; min = -3; max = 3; step = 0.5; default = 1 }
Update {
  float deg = 2 * (n - 1);
  float err = abs(f(u) - p(u));
  info = "Маклорен для cos x: 1 − x²/2! + x⁴/4! − …, выбранная степень " + format(deg,0) + ". При x = " + format(u,1) + " многочлен ≈ " + format(p(u),6) + ", cos x ≈ " + format(f(u),6) + ", абсолютная ошибка ≈ " + format(err,6) + ".";
}
]
