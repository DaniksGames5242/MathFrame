[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed;
string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Circle { name = "c"; center = O; radius = 4; interact = false }
new Point { name = "A"; pos = (4, 0); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (-2, 3.4641); dynamic = false; collision = false; text = true("B") }
new Point { name = "P"; pos = (-2, -3.4641); dynamic = false; collision = false; text = true("P") }
new Line { name = "oa"; pos = (O, A); color = #f59e0b; interact = false }
new Line { name = "ob"; pos = (O, B); color = #f59e0b; interact = false }
new Line { name = "pa"; pos = (P, A); color = #3b82f6; interact = false }
new Line { name = "pb"; pos = (P, B); color = #3b82f6; interact = false }
new Angle { name = "inscr"; lines = (pa, pb) }
draw Angle { name = "draw_inscr"; angle = "inscr" }
float inside = 0;
new UI { type = button; label = "P на меньшей дуге"; action = "inside = 1" }
new UI { type = button; label = "P на большей дуге"; action = "inside = 0" }
new Point { name = "M"; pos = (2, 3.4641); dynamic = false; collision = false; active = false }
draw Arc { name = "selected"; type = ThreePoints; points = (A, M, B); color = #22c55e; thickness = 3 }
Update {
  float t = 240; float deg = 120;
  if (inside == 1) { t = 60; deg = 240; }
  P.pos.x = 4 * cos(t * pi / 180); P.pos.y = 4 * sin(t * pi / 180);
  M.pos.x = -P.pos.x; M.pos.y = -P.pos.y;
  info = "**Вписанный угол:** дуга AB без P = " + format(deg, 0) + "°, поэтому ∠APB = " + format(inscr.measure, 1) + "° = " + format(deg, 0) + "° / 2. Жёлтые радиусы образуют меньший центральный угол 120°, но вписанный угол может опираться на большую дугу.";
}
]
