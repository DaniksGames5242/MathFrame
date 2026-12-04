[
description = "{info}"
field width = 17; field height = 13;
camera type = fixed;
string info = ""; float chosen = 0; float d = 3; float r = 2; float radius = 3;
new Point { name = "O"; pos = (-4,-3); dynamic = false; collision = false; text = true("O") }
new Point { name = "X"; pos = (6,-3); dynamic = false; collision = false }
new Point { name = "Y"; pos = (-4,6); dynamic = false; collision = false }
new Point { name = "BX"; pos = (3,-3); dynamic = false; collision = false }
new Point { name = "BY"; pos = (-4,4); dynamic = false; collision = false }
new Point { name = "S"; pos = (4,5); dynamic = false; collision = false }
new Point { name = "M"; pos = (-1,0); dynamic = false; collision = false; text = true("M"); color = #f97316 }
new Point { name = "H"; pos = (-1,-3); dynamic = false; collision = false; text = true("H") }
new Point { name = "K"; pos = (-4,0); dynamic = false; collision = false; text = true("K") }
new Point { name = "P"; pos = (-4,-1); dynamic = false; collision = false }
new Point { name = "Q"; pos = (6,-1); dynamic = false; collision = false }
new Line { name = "side1"; pos = (O,X); color = #64748b }
new Line { name = "side2"; pos = (O,Y); color = #64748b }
new Line { name = "bis"; pos = (O,S); color = #3b82f6 }
new Line { name = "first"; pos = (M,H); color = #f97316 }
new Line { name = "second"; pos = (M,K); color = #f97316 }
new Line { name = "par"; pos = (P,Q); active = chosen == 1; color = #14b8a6 }
new Circle { name = "w"; center = M; radius = radius; color = #f97316; thickness = 3 }
new UI { type = button; label = "Центр на биссектрисе"; action = "chosen = 0" }
new UI { type = button; label = "Заданный радиус"; action = "chosen = 1" }
new UI { type = slider; label = "Сдвиг центра, свободный режим"; variable = d; min = 1; max = 4; step = 1; default = 3 }
new UI { type = slider; label = "Радиус, режим построения"; variable = r; min = 1; max = 4; step = 1; default = 2 }
Update {
  radius = d;
  if (chosen == 1) { radius = r; }
  M.pos.x = O.pos.x + radius; M.pos.y = O.pos.y + radius;
  H.pos.x = M.pos.x; K.pos.y = M.pos.y;
  P.pos.y = M.pos.y; Q.pos.y = M.pos.y;
  info = "Свободный центр на биссектрисе: MH = MK = " + format(radius, 0) + ". Один радиус касается обеих сторон.";
  if (chosen == 1) {
    info = "Радиус " + format(r, 0) + ": зелёная прямая параллельна нижней стороне на расстоянии " + format(r, 0) + ". Её пересечение с биссектрисой даёт центр M; MH = MK = " + format(radius, 0) + ".";
  }
}
]
