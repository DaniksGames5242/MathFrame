[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed;
drag smoothing = 0;
string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Circle { name = "c"; center = O; radius = 3.5; interact = false }
new Point { name = "A"; pos = (3.5, 0); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (-3.5, 0); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (1, 3); dynamic = false; collision = false; text = true("C") }
new Point { name = "D"; pos = (-1.197, -3.289); dynamic = false; collision = false; text = true("D") }
new Point { name = "X"; pos = (0, 0); dynamic = false; collision = false; text = true("X") }
new Line { name = "ab"; pos = (A, B); color = #3b82f6; interact = false }
new Line { name = "cd"; pos = (C, D); color = #f59e0b; interact = false }
new Line { name = "xa"; pos = (X, A); color = #3b82f6; interact = false }
new Line { name = "xc"; pos = (X, C); color = #f59e0b; interact = false }
new Angle { name = "ang"; lines = (xa, xc) }
draw Angle { name = "draw_ang"; angle = "ang" }
draw Arc { name = "AC"; type = CenterRadius; center = O; radius = 3.5; from = C; to = A; color = #22c55e; thickness = 3 }
draw Arc { name = "BD"; type = CenterRadius; center = O; radius = 3.5; from = D; to = B; color = #22c55e; thickness = 3 }
float theta = 50;
new UI { type = slider; variable = theta; label = "дуга AC, °"; min = 25; max = 145; step = 1; default = 50 }

Update {
  C.pos.x = 3.5 * cos(theta * pi / 180); C.pos.y = 3.5 * sin(theta * pi / 180);
  D.pos.x = 3.5 * cos(250 * pi / 180); D.pos.y = 3.5 * sin(250 * pi / 180);
  X.pos.x = (D.pos.x * C.pos.y - C.pos.x * D.pos.y) / (C.pos.y - D.pos.y);
  info = "**Хорды AB и CD пересекаются в X.** Дуги для выбранного угла и вертикального к нему: AC = " + format(theta, 0) + "°, BD = 70°. ∠AXC = " + format(ang.measure, 1) + "°. Полусумма = " + format((theta + 70) / 2, 1) + "°.";
}
]
