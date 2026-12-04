[
description = "{info}"
field width = 16; field height = 10; camera type = fixed;
float h = 2; string info = "";
new Point { name = "A"; pos = (-6,0); dynamic = false; collision = false; active = false }
new Point { name = "B"; pos = (6,0); dynamic = false; collision = false; active = false }
new Point { name = "C"; pos = (-6,2); dynamic = false; collision = false; active = false }
new Point { name = "D"; pos = (6,2); dynamic = false; collision = false; active = false }
new Line { name = "l"; pos = (A,B); color = #3b82f6; thickness = 5 }
new Line { name = "m"; pos = (C,D); color = #f59e0b; thickness = 3 }
new UI { type = slider; label = "Высота второй прямой"; variable = h; min = -4; max = 4; step = 1; default = 2 }
Update {
  C.pos.y = h; D.pos.y = h;
  if (h == 0) { info = "Расстояние: 0. Прямые совпадают, все точки общие."; }
  else { info = "Расстояние: " + format(abs(h),0) + ". Прямые параллельны и различны, общих точек нет."; }
}
]
