[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed;
drag smoothing = 0;
string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Circle { name = "c"; center = O; radius = 3.2; interact = false }
new Point { name = "A"; pos = (3.2, 0); dynamic = false; collision = false; text = true("A") }
new Point { name = "T"; pos = (3.2, 4.5); dynamic = false; collision = false; text = true("T") }
new Point { name = "B"; pos = (-1.6, 2.7713); dynamic = false; collision = false; text = true("B") }
new Line { name = "ab"; pos = (A, B); color = #f59e0b; interact = false }
new Line { name = "at"; pos = (A, T); color = #3b82f6; interact = false }
new Angle { name = "ang"; lines = (at, ab) }
draw Angle { name = "draw_ang"; angle = "ang" }
draw Arc { name = "selected"; type = CenterRadius; center = O; radius = 3.2; from = B; to = A; color = #22c55e; thickness = 3 }
float theta = 120;
new UI { type = slider; variable = theta; label = "выбранная дуга AB, °"; min = 20; max = 340; step = 1; default = 120 }

Update {
  B.pos.x = 3.2 * cos(theta * pi / 180); B.pos.y = 3.2 * sin(theta * pi / 180);
  info = "**Касательная AT и хорда AB.** Выбранная дуга AB внутри угла: " + format(theta, 0) + "°. Её половина = " + format(theta / 2, 1) + "°, ∠TAB = " + format(ang.measure, 1) + "°. Для противоположного луча касательной угол и дуга будут другими.";
}
]
