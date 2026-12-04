[
description = "{info}"
field width = 12; field height = 10;
camera type = fixed; drag smoothing = 0;
float L = 5; float x = 3; float y = 0; string info = "";
new Point { name = "W"; pos = (-4, -4); dynamic = false; collision = false }
new Point { name = "F"; pos = (-4, -4); dynamic = false; collision = false; text = true("F") }
new Point { name = "T"; pos = (-4, -4); dynamic = false; collision = false; text = true("T") }
new Line { name = "wall"; pos = (W, T) }
new Line { name = "floor"; pos = (W, F) }
new Line { name = "ladder"; pos = (F, T); color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "расстояние нижнего конца от стены x"; variable = x; min = 0.3; max = 5; step = 0.1; default = 3 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Update {
  y = sqrt(L * L - x * x);
  F.pos.x = -4 + x;
  T.pos.y = -4 + y;
  float vy = 0; if (y > 0) { vy = -x / y; }
  info = "Лестница длиной 5 м: x = " + num(x,1) + " м, высота y ≈ " + num(y,3) + " м. ";
  if (y == 0) { info = info + "При y = 0 делить на y нельзя; это предельное положение, формула скорости не применима."; }
  else { info = info + "При dx/dt = 1 м/с вертикальная скорость dy/dt = −(x/y)·dx/dt ≈ " + num(vy,3) + " м/с."; }
}
]
