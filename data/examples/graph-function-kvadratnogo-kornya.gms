[
description = "{info}"
field width = 12;
field height = 7;
camera type = fixed;
camera start offset = (4.25, 1.1);
float x = 4;
string info = "";
func f(t) = sqrt(t);
draw Function { name = "rootGraph"; f = "f"; xmin = 0; xmax = 9; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; color = #3b82f6 }
new Point { name = "P"; pos = (4, 2); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "Аргумент x"; variable = x; min = 0; max = 9; step = 1; default = 4 }
Update {
  P.pos.x = x;
  P.pos.y = f(x);
  info = "x = " + format(x, 0) + "; y = √x: " + format(P.pos.y, 2) + " (значение округлено до сотых, если нужно). Проверь x = 0, 4, 9. Слева от нуля действительных значений нет.";
}
]
