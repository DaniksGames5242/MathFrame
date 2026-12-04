[
description = "{info}"
field width = 19; field height = 14;
camera type = fixed;
string info = ""; float mode = 1; float b = 4; float ra = 4; float rb = 0; float shownC = 1; float shownD = 0;
new Point { name = "A"; pos = (-3, -2); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (2, -2); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (-2, 1); dynamic = false; collision = false; text = true("C"); active = shownC > 0.5 }
new Point { name = "D"; pos = (-2, -5); dynamic = false; collision = false; text = true("D"); active = shownD > 0.5 }
new Point { name = "U"; pos = (0, 0); dynamic = false; collision = false }
new Point { name = "V"; pos = (0, 0); dynamic = false; collision = false }
new Line { name = "ab"; pos = (A, B); color = #64748b }
new Line { name = "ac"; pos = (A, C); active = shownC > 0.5; color = #f97316 }
new Line { name = "bc"; pos = (B, C); active = shownC > 0.5; color = #f97316 }
new Line { name = "ad"; pos = (A, D); active = shownD > 0.5; color = #14b8a6 }
new Line { name = "bd"; pos = (B, D); active = shownD > 0.5; color = #14b8a6 }
new Line { name = "au"; pos = (A, U); active = mode == 3; color = #3b82f6 }
new Line { name = "bv"; pos = (B, V); active = mode == 3; color = #3b82f6 }
new Circle { name = "ringA"; center = A; radius = ra; active = mode != 3; color = #3b82f6 }
new Circle { name = "ringB"; center = B; radius = rb; active = mode == 2; color = #14b8a6 }
new UI { type = button; label = "Две стороны и угол"; action = "mode = 1" }
new UI { type = button; label = "Три стороны"; action = "mode = 2" }
new UI { type = button; label = "Сторона и два угла"; action = "mode = 3" }
new UI { type = slider; label = "Длина AC для трёх сторон"; variable = b; min = 1; max = 6; step = 1; default = 4 }
Update {
  C.pos.x = A.pos.x + 2; C.pos.y = A.pos.y + 2 * sqrt(3);
  D.pos.x = A.pos.x; D.pos.y = A.pos.y;
  U.pos.x = A.pos.x; U.pos.y = A.pos.y;
  V.pos.x = B.pos.x; V.pos.y = B.pos.y;
  ra = 0; rb = 0; shownC = 1; shownD = 0;
  info = "Две стороны и угол: AB = 5, AC = 4, угол A = 60°. Дуга из A задаёт AC на заданном луче.";
  if (mode == 1) { ra = 4; }
  if (mode == 2) {
    ra = b; rb = 3; shownC = 0;
    C.pos.x = A.pos.x; C.pos.y = A.pos.y;
    info = "Три стороны: AC = " + format(b, 0) + ", AB = 5, BC = 3. Окружности не пересекаются; треугольника нет.";
    if (b == 2) {
      C.pos.x = A.pos.x + 2;
      info = "Три стороны: 2 + 3 = 5. Окружности касаются; вершины на одной прямой, треугольника нет.";
    }
    if (b > 2) {
      shownC = 1; shownD = 1;
      float u = (b * b + 16) / 10;
      float v = sqrt(b * b - u * u);
      C.pos.x = A.pos.x + u; C.pos.y = A.pos.y + v;
      D.pos.x = A.pos.x + u; D.pos.y = A.pos.y - v;
      info = "Три стороны: AC = " + format(b, 0) + ", AB = 5, BC = 3. Две зеркальные вершины C и D; треугольники равны.";
    }
  }
  if (mode == 3) {
    C.pos.x = A.pos.x + 2.5; C.pos.y = A.pos.y + 2.5;
    U.pos.x = A.pos.x + 6; U.pos.y = A.pos.y + 6;
    V.pos.x = B.pos.x - 6; V.pos.y = B.pos.y + 6;
    info = "Сторона и два угла: AB = 5, угол A = 45°, угол B = 45°. Лучи дают вершину C; угол C = 90°.";
  }
}
]
