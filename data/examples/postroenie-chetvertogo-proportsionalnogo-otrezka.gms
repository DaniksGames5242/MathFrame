[
description = "{info}"
field width = 17; field height = 13;
camera type = fixed;
string info = ""; float b = 6; float out = 4;
new Point { name = "O"; pos = (-4,-3); dynamic = false; collision = false; text = true("O") }
new Point { name = "A"; pos = (-1,-3); dynamic = false; collision = false; text = true("A"); color = #3b82f6 }
new Point { name = "B"; pos = (2,-3); dynamic = false; collision = false; text = true("B"); color = #14b8a6 }
new Point { name = "C"; pos = (-4,-1); dynamic = false; collision = false; text = true("C"); color = #3b82f6 }
new Point { name = "D"; pos = (-4,1); dynamic = false; collision = false; text = true("D"); color = #14b8a6 }
new Point { name = "X"; pos = (5,-3); dynamic = false; collision = false }
new Point { name = "Y"; pos = (-4,5); dynamic = false; collision = false }
new Line { name = "ray1"; pos = (O,X); color = #64748b }
new Line { name = "ray2"; pos = (O,Y); color = #64748b }
new Line { name = "ac"; pos = (A,C); color = #3b82f6; thickness = 3 }
new Line { name = "bd"; pos = (B,D); color = #14b8a6; thickness = 3 }
new UI { type = slider; label = "Отрезок OB"; variable = b; min = 1.5; max = 9; step = 1.5; default = 6 }
Update {
  out = b*2/3; B.pos.x = O.pos.x+b; D.pos.y = O.pos.y+out;
  info = "OA = 3, OC = 2, OB = " + format(b,1) + ". По параллельным отрезкам AC и BD: OD = " + format(out,1) + ".";
  if(b==3){info = "OB = OA = 3: B совпадает с A, D совпадает с C; OD = 2. Проводить новую параллель не требуется.";}
}
]
