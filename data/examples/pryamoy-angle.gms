[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
drag smoothing = 0;
string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Point { name = "A"; pos = (-5, 0); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (0, 5); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (5, 0); dynamic = false; collision = false; text = true("C") }
new Point { name = "D"; pos = (0, -5); dynamic = false; collision = false; text = true("D") }
new Line { name = "oa"; pos = (O, A); color = #3b82f6; interact = false }
new Line { name = "ob"; pos = (O, B); color = #f59e0b; interact = false }
new Line { name = "oc"; pos = (O, C); color = #3b82f6; interact = false }
new Line { name = "od"; pos = (O, D); color = #f59e0b; interact = false }

new Angle { name = "aob"; lines = (oa, ob) }
new Angle { name = "cod"; lines = (oc, od) }
new Angle { name = "boc"; lines = (ob, oc) }
new Angle { name = "doa"; lines = (od, oa) }
draw Angle { angle = "aob" }
draw Angle { angle = "cod" }
float turn = 0;
new UI { type = slider; label = "поворот фигуры, °"; variable = turn; min = 0; max = 90; step = 5; default = 0 }
Update {
  float t = turn * pi / 180;
  A.pos.x = -5*cos(t); A.pos.y = -5*sin(t);
  B.pos.x = -5*sin(t); B.pos.y = 5*cos(t);
  C.pos.x = -A.pos.x; C.pos.y = -A.pos.y;
  D.pos.x = -B.pos.x; D.pos.y = -B.pos.y;
  info = "**Поворот рисунка на " + format(turn,0) + "°.** ∠AOB = " + format(aob.measure,0) + "°. Вертикальный ему ∠COD = " + format(cod.measure,0) + "°. Соседние углы BOC и DOA тоже прямые, сумма четырёх = " + format(aob.measure+boc.measure+cod.measure+doa.measure,0) + "°.";
}

]
