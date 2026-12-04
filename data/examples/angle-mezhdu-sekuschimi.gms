[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed;
drag smoothing = 0;
string info = "";
new Point { name = "O"; pos = (0, 1.5); dynamic = false; collision = false; text = true("O") }
new Circle { name = "c"; center = O; radius = 2.6; interact = false }
new Point { name = "X"; pos = (0, -5); dynamic = false; collision = false; text = true("X") }
new Point { name = "A"; pos = (0, 0); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (0, 0); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (0, 0); dynamic = false; collision = false; text = true("C") }
new Point { name = "D"; pos = (0, 0); dynamic = false; collision = false; text = true("D") }
new Line { name = "xb"; pos = (X, B); color = #3b82f6; interact = false }
new Line { name = "xd"; pos = (X, D); color = #f59e0b; interact = false }
new Angle { name = "ang"; lines = (xb, xd) }
draw Angle { name = "draw_ang"; angle = "ang" }
draw Arc { name = "near"; type = CenterRadius; center = O; radius = 2.6; from = A; to = C; color = #22c55e; thickness = 3 }
draw Arc { name = "far"; type = CenterRadius; center = O; radius = 2.6; from = D; to = B; color = #22c55e; thickness = 3 }
float theta = 12;
new UI { type = slider; variable = theta; label = "отклонение от оси, °"; min = 5; max = 20; step = 1; default = 12 }

Update {
  float t = theta * pi / 180;
  float cx = sin(t); float cy = cos(t);
  float gap = sqrt(2.6 * 2.6 - 6.5 * 6.5 * cx * cx);
  float lo = 6.5 * cy - gap; float hi = 6.5 * cy + gap;
  A.pos.x = lo * cx; A.pos.y = -5 + lo * cy;
  C.pos.x = -A.pos.x; C.pos.y = A.pos.y;
  B.pos.x = hi * cx; B.pos.y = -5 + hi * cy;
  D.pos.x = -B.pos.x; D.pos.y = B.pos.y;
  float near = 2 * asin(A.pos.x / 2.6) * 180 / pi;
  float far = 2 * asin(B.pos.x / 2.6) * 180 / pi;
  info = "**Секущие из X.** Ближняя дуга AC = " + format(near, 1) + "°. Дальняя дуга BD = " + format(far, 1) + "°. Полуразность = " + format((far - near) / 2, 1) + "°, ∠AXC = " + format(ang.measure, 1) + "°.";
}
]
