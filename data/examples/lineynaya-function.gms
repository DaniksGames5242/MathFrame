[
description = "{info}"
field width = 12;
field height = 10;
camera type = fixed;
float k = -2; float b = 3;
string info = "";
func f(x) = k*x+b;
draw Function { name = "lineGraph"; f = "f"; xmin = -6; xmax = 6; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "B"; pos = (0, 3); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "C"; pos = (1, 1); dynamic = false; collision = false; color = #3b82f6 }
new UI { type = slider; label = "Наклон k"; variable = k; min = -3; max = 3; step = 1; default = -2 }
new UI { type = slider; label = "Пересечение b"; variable = b; min = -2; max = 3; step = 1; default = 3 }
Update {
  B.pos.y = b;
  C.pos.y = k+b;
  string direction = "График идёт вверх.";
  if (k < 0) { direction = "График идёт вниз."; }
  if (k == 0) { direction = "График горизонтален."; }
  info = "При x = 0 получаем y = " + format(b, 0) + "; при x = 1 получаем y = " + format(k+b, 0) + ". Изменение равно k = " + format(k, 0) + ". " + direction;
}
]
