[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed;
string info = ""; float h = 3; float over = 0;
new Point { name = "A"; pos = (-4,-2); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (0,1); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (4,-2); dynamic = false; collision = false; text = true("C") }
new Line { name = "ab"; pos = (A,B); color = #3b82f6; thickness = 5 }
new Line { name = "bc"; pos = (B,C); color = #3b82f6; thickness = 5 }
new Line { name = "ac"; pos = (A,C); color = #f97316; thickness = 2 }
new UI { type = button; label = "Изгиб"; action = "h = 3; over = 0" }
new UI { type = button; label = "Без изгиба и возврата"; action = "h = 0; over = 0" }
new UI { type = button; label = "Дальше C и обратно"; action = "h = 0; over = 1" }
Update {
  B.pos.y = -2+h; B.pos.x = 6*over;
  float d = ab.length+bc.length;
  info = "Ломаная ABC: AB + BC = " + format(d,0) + "; прямая AC = 8. С изгибом путь длиннее.";
  if (h == 0 && over == 0){info = "Ломаная ABC: AB + BC = 8; прямая AC = 8. Равенство: звенья на одной прямой и без возврата.";}
  if (over == 1){info = "Ломаная ABC: AB + BC = 12; прямая AC = 8. Звенья на одной прямой, но возврат удлиняет путь.";}
}
]
