[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed;
string info = "";
new Point { name = "A"; pos = (-2, 0); color = #f59e0b }
new Point { name = "M"; pos = (4, 3); color = #3b82f6 }
new Point { name = "F"; pos = (0, 0); dynamic = false; collision = false; collideWithPoints = false }
new Line { name = "aF"; pos = (A, F) }
Update {
  float dx = M.pos.x - A.pos.x; float dy = M.pos.y - A.pos.y;
  float len = sqrt(dx * dx + dy * dy);
  if (len < 0.000001) {
    F.pos.x = A.pos.x; F.pos.y = A.pos.y;
    info = "**A и M совпали:** по одной точке нельзя определить направление луча.";
  } else {
    F.pos.x = A.pos.x + dx / len * 100; F.pos.y = A.pos.y + dy / len * 100;
    info = "**Начало луча** — точка A: она принадлежит лучу. Луч продолжается из A через M. Расстояние от A до себя равно нулю, а AM = " + format(len, 2) + ".";
  }
}
]
