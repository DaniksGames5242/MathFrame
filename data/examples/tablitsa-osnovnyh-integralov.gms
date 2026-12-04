[
description = "{info}"
field width = 5.6; field height = 12;
camera type = fixed;
float n = 0.5; string info = "";
func f(x) = pow(x, n);
func F(x) = primitive(x);
Function primitive(x) {
  if (abs(n + 1) < 0.00000001) { return log(x); }
  return (pow(x, n + 1) - 1) / (n + 1);
}
draw Function { name = "gf"; f = "f"; xmin = 0.05; xmax = 2.8; grid = true; color = #3b82f6; thickness = 3 }
draw Function { name = "gF"; f = "F"; xmin = 0.05; xmax = 2.8; color = #f59e0b; thickness = 3 }
new UI { type = slider; label = "показатель n"; variable = n; min = -2; max = 2; step = 0.1; default = 0.5 }
Update {
  if (abs(n + 1) < 0.00000001) { info = "**n = −1,0.** ∫dx/x = ln x + C при x > 0; обычная формула степени неприменима."; }
  else { info = "**n = " + format(n, 1) + ".** ∫xⁿdx = xⁿ⁺¹/(n + 1) + C (x > 0). Оранжевая кривая нормирована условием F(1) = 0, то есть C = −1/(n + 1)."; }
}
]
