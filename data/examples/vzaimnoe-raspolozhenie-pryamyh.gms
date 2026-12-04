[
description = "{info}"
field width = 16; field height = 10; camera type = fixed;
string mode = "cross"; string info = "";
new Point { name = "A"; pos = (-6,0); dynamic = false; collision = false; active = false }
new Point { name = "B"; pos = (6,0); dynamic = false; collision = false; active = false }
new Point { name = "C"; pos = (-6,2); dynamic = false; collision = false; active = false }
new Point { name = "D"; pos = (6,-2); dynamic = false; collision = false; active = false }
new Point { name = "O"; pos = (0,0); dynamic = false; collision = false; text = true("O"); color = #22c55e; active = mode == "cross" }
new Line { name = "l"; pos = (A,B); color = #3b82f6; thickness = 5 }
new Line { name = "m"; pos = (C,D); color = #f59e0b; thickness = 3 }
new UI { type = select; label = "Расположение"; variable = mode; options = ("cross","parallel","same"); labels = ("Пересекаются","Параллельны","Совпадают"); default = "cross" }
Update {
  if (mode == "cross") { C.pos.y = 2; D.pos.y = -2; info = "Пересекаются: ровно одна общая точка O."; }
  if (mode == "parallel") { C.pos.y = 2; D.pos.y = 2; info = "Параллельны: общих точек нет, расстояние между прямыми 2."; }
  if (mode == "same") { C.pos.y = 0; D.pos.y = 0; info = "Совпадают: все точки общие, расстояние между линиями 0."; }
}
]
