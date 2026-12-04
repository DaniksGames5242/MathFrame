[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed;
string info = ""; float step = 0; float h = 4;
new Point { name = "A"; pos = (3,4); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (-3,0); dynamic = false; collision = false; text = true("B") }
new Point { name = "C"; pos = (3,0); dynamic = false; collision = false; text = true("C") }
new Point { name = "M"; pos = (0,0); dynamic = false; collision = false; text = true("M") }
new Point { name = "D"; pos = (-3,-4); dynamic = false; collision = false; text = true("D"); color = #f97316; active = step > 0 }
new Line { name = "ab"; pos = (A,B); color = #64748b }
new Line { name = "ac"; pos = (A,C); color = #64748b }
new Line { name = "bc"; pos = (B,C); color = #64748b }
new Line { name = "am"; pos = (A,M); color = #3b82f6; thickness = 3 }
new Line { name = "md"; pos = (M,D); color = #f97316; thickness = 3; active = step > 0 }
new Line { name = "bd"; pos = (B,D); color = #14b8a6; thickness = 3; active = step > 1 }
new Line { name = "cd"; pos = (C,D); color = #14b8a6; thickness = 3; active = step > 1 }
new UI { type = button; label = "Показать медиану"; action = "step = 0" }
new UI { type = button; label = "Удвоить медиану"; action = "step = 1" }
new UI { type = button; label = "Соединить D с B и C"; action = "step = 2" }
new UI { type = slider; label = "Высота вершины A"; variable = h; min = 0; max = 5; step = 1; default = 4 }
Update {
 A.pos.y = h; D.pos.y = -h;
 float m = am.length;
 info = "M — середина BC. Медиана AM = " + format(m,2) + ".";
 if(step==1){info = "AM = MD = " + format(m,2) + "; AD = " + format(2*m,2) + ".";}
 if(step==2){info = "ABDC — параллелограмм: AC = BD = " + format(bd.length,2) + "; AD = " + format(2*m,2) + ".";}
 if(h==0){info = "A, B и C лежат на одной прямой. Симметричное продолжение есть, но треугольник и параллелограмм вырождены.";}
}
]
