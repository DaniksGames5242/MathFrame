[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed;
string info = "";
new Point { name = "A"; pos = (-6, -2); text = true("A") }
new Point { name = "B"; pos = (6, 1); text = true("B") }
new Point { name = "P"; pos = (0, 4); text = true("P") }
new Point { name = "F"; pos = (0, -1); dynamic = false; collision = false; color = #3b82f6; text = true("F") }
new Line { name = "ab"; pos = (A, B) }
new Line { name = "pf"; pos = (P, F); color = #3b82f6 }
new Line { name = "fb"; pos = (F, B); color = "transparent" }
new Angle { name = "ang1"; lines = (pf, fb) }
draw Angle { name = "da1"; angle = "ang1" }
Update {
  float dx = B.pos.x - A.pos.x; float dy = B.pos.y - A.pos.y; float d2 = dx * dx + dy * dy;
  float t = ((P.pos.x - A.pos.x) * dx + (P.pos.y - A.pos.y) * dy) / d2;
  F.pos.x = A.pos.x + t * dx; F.pos.y = A.pos.y + t * dy;
  float px = P.pos.x - F.pos.x; float py = P.pos.y - F.pos.y;
  float distance = sqrt(px * px + py * py);
  float dot = px * dx + py * dy;
  if (abs(dot) < 0.000001) { dot = 0; }
  info = "Модель показывает построенный перпендикуляр PF. На бумаге из P отмечают две равноудалённые точки на AB и проводят серединный перпендикуляр к отрезку между ними.\n\nPF = " + format(distance, 2) + ". Проверка перпендикулярности в координатах: (P−F)·(B−A) = " + format(dot, 2) + ".";
  if (distance < 0.000001) { info = "Точка P лежит на AB: расстояние до прямой равно 0. Построение из внешней точки здесь не применяется."; }
}
]
