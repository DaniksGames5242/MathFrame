[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float x0 = 4; string info = "";
func f(x) = sqrt(x);
draw Function { name = "gr"; f = "f"; xmin = 0; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (4,2); dynamic = false; collision = false; color = #f59e0b; active = x0 >= 0 }
new UI { type = slider; label = "Подкоренное число"; variable = x0; min = -4; max = 9; step = 1; default = 4 }
Update {
  if (x0 < 0) {
    info = "Подкоренное число " + format(x0,0) + " отрицательное. Такого действительного квадратного корня нет: квадрат действительного числа не бывает отрицательным.";
  } else {
    float z = sqrt(x0); P.pos.x = x0; P.pos.y = z;
    if(round(z)==z){ info = "√" + format(x0,0) + " = " + format(z,0) + ". Выбрано неотрицательное число, квадрат которого равен " + format(x0,0) + "."; }
    else { info = "√" + format(x0,0) + " ≈ " + format(z,3) + ". Указано приближение неотрицательного корня."; }
  }
}
]
