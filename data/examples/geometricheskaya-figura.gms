[
description = "{info}"
field width = 18; field height = 12; camera type = fixed;
float x = 0; float y = 0; string info = "";
new Point { name = "A"; pos = (-3,-2); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (3,-2); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (3,2); dynamic = false; collision = false; text = true("C") }
new Point { name = "D"; pos = (-3,2); dynamic = false; collision = false; text = true("D") }
new Point { name = "P"; pos = (0,0); dynamic = false; collision = false; text = true("P"); color = #f59e0b }
new Line { name = "ab"; pos = (A,B) }
new Line { name = "bc"; pos = (B,C) }
new Line { name = "cd"; pos = (C,D) }
new Line { name = "da"; pos = (D,A) }
new Figure { name = "rect"; elements = (ab,bc,cd,da) }
new UI { type = slider; label = "Положение P по горизонтали"; variable = x; min = -6; max = 6; step = 1; default = 0 }
new UI { type = slider; label = "Положение P по вертикали"; variable = y; min = -4; max = 4; step = 1; default = 0 }
Update {
  P.pos.x = x; P.pos.y = y;
  if (abs(x) > 3 || abs(y) > 2) { info = "P снаружи прямоугольника. Она не принадлежит его области."; }
  else {
    if (abs(x) == 3 || abs(y) == 2) { info = "P на границе прямоугольника. Она принадлежит замкнутой области, но не её внутренности."; }
    else { info = "P внутри прямоугольника. Она принадлежит его области, но не границе."; }
  }
  info = info + " Площадь всей области: 6·4 = 24.";
}
]
