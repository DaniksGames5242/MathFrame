[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed;
drag smoothing = 0;
string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Circle { name = "c"; center = O; radius = 3.5; interact = false }
new Point { name = "A"; pos = (3.5, 0); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (0, 3.5); dynamic = false; collision = false; text = true("B") }
new Line { name = "oa"; pos = (O, A); color = #f59e0b; interact = false }
new Line { name = "ob"; pos = (O, B); color = #f59e0b; interact = false }
draw Arc { name = "selected"; type = CenterRadius; center = O; radius = 3.5; from = B; to = A; color = #3b82f6; thickness = 3 }
float theta = 100;
new UI { type = slider; variable = theta; label = "поворот от OA к OB, °"; min = 20; max = 340; step = 1; default = 100 }

Update {
  B.pos.x = 3.5 * cos(theta * pi / 180); B.pos.y = 3.5 * sin(theta * pi / 180);
  float small = min(theta, 360 - theta);
  info = "**Центральный угол:** мера выбранной дуги AB равна повороту от OA к OB против часовой стрелки: " + format(theta, 0) + "°. Мера другой дуги = " + format(360-theta, 0) + "°, меньший угол между радиусами = " + format(small, 0) + "°.";
}
]
