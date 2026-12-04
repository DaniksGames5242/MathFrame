[
description = "{info}"
field width = 12; field height = 10;
camera type = fixed;
string info = ""; float raylen = 4;
new UI { type = slider; label = "длина показанной части OA"; variable = raylen; min = 2; max = 6; step = 1; default = 4 }
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false }
new Point { name = "A"; pos = (4, 0); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (0, 4); dynamic = false; collision = false; text = true("B") }
new Line { name = "oa"; pos = (O, A) }
new Line { name = "ob"; pos = (O, B) }
new Angle { name = "ang"; lines = (oa, ob); lock = true }
draw Angle { name = "da"; angle = "ang" }
Update {
  A.pos.x = raylen;
  info = "∠AOB = 90°. OA = " + format(raylen, 0) + ". Видимая длина стороны меняется, направления остаются перпендикулярными.";
}
]
