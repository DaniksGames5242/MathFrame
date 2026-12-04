[
description = "{info}"
field width = 14; field height = 10;
camera type = fixed;
float R = 3; string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Circle { name = "c"; center = O; radius = R; color = #f59e0b }
new Point { name = "P"; pos = (3, 2); text = true("P"); collideWithPoints = false }
new Line { name = "op"; pos = (O, P) }
new UI { type = slider; label = "радиус R"; variable = R; min = 1; max = 6; step = 0.1; default = 3 }
Update {
  float d = sqrt(P.pos.x * P.pos.x + P.pos.y * P.pos.y);
  string rel = "P не принадлежит окружности";
  if (abs(d - R) < 0.0000001) { rel = "P принадлежит окружности с точностью вычислений"; }
  else if (abs(d - R) < 0.1) { rel = "P очень близка к окружности, но не принадлежит ей"; }
  info = "**Геометрическое место точек** — все точки плоскости, удовлетворяющие условию. Например, множество точек, удалённых от O ровно на R, — окружность. OP = " + format(d, 2) + ", R = " + format(R, 2) + ": " + rel + ".";
}
]
