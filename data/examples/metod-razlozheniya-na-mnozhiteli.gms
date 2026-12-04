[
description = "{info}"
field width = 12.6; field height = 8;
camera type = fixed; drag smoothing = 0;
float k = 0.5; string info = "";
func f(x) = sin(x) * (sin(x) - k);
draw Function { name = "gf"; f = "f"; xmin = -6.28; xmax = 6.28; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "k"; variable = k; min = -1.5; max = 1.5; step = 0.5; default = 0.5 }
Update {
  string r = "Первый множитель всегда даёт x = πn.";
  if (k == 0) { r = r + " Второй множитель повторяет ту же серию, новых корней нет."; }
  if (abs(k) > 1) { r = r + " Для второго множителя |k| > 1, корней нет."; }
  if (k == 1) { r = r + " Второй множитель даёт одну дополнительную серию x = π/2 + 2πn."; }
  if (k == -1) { r = r + " Второй множитель даёт одну дополнительную серию x = −π/2 + 2πn."; }
  if (k != 0 && abs(k) < 1) { r = r + " Второй множитель даёт две серии: x = arcsin(k) + 2πn или π − arcsin(k) + 2πn."; }
  info = "sin x · (sin x − k) = 0, k = " + format(k,1) + ". " + r;
}
]
