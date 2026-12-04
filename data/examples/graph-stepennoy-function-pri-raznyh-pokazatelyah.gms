[
description = "{info}"
field width = 12;
field height = 36;
camera type = fixed;
float a = 0.5;
string info = "";
func f(x) = pow(x, a);
draw Function { name = "power"; f = "f"; xmin = 0.02; xmax = 5; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "U"; pos = (1, 1); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "V"; pos = (4, 2); dynamic = false; collision = false; color = #3b82f6 }
new UI { type = slider; label = "Показатель a"; variable = a; min = 0.25; max = 2; step = 0.25; default = 0.5 }
Update {
  V.pos.y = f(4);
  info = "На положительной полуоси при a = " + format(a, 2) + " функция возрастает: при x = 1 получаем 1, а при x = 4 получаем " + format(f(4), 2) + ". Сравни a = 0,5 и a = 2.";
}
]
