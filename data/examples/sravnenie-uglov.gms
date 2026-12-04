[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed;
string info = "";

float degblue=45; float degorange=70; float armLen=4;
new Point { name = "U"; pos = (-3.8, -1.7); dynamic = false; collision = false; text = true("U") }
new Point { name = "A"; pos = (0.2, -1.7); dynamic = false; collision = false; text = true("A") }
new Point { name = "B"; pos = (-1, -1.7); dynamic = false; collision = false; text = true("B") }
new Point { name = "V"; pos = (3, -1.7); dynamic = false; collision = false; text = true("V") }
new Point { name = "C"; pos = (6, -1.7); dynamic = false; collision = false; text = true("C") }
new Point { name = "D"; pos = (3.8, 1); dynamic = false; collision = false; text = true("D") }
new Line { name = "ua"; pos = (U, A); interact = false; color = #3b82f6 }
new Line { name = "ub"; pos = (U, B); interact = false; color = #3b82f6 }
new Line { name = "vc"; pos = (V, C); interact = false; color = #f59e0b }
new Line { name = "vd"; pos = (V, D); interact = false; color = #f59e0b }
new UI { type = slider; label = "синий угол, °"; variable = degblue; min = 15; max = 160; step = 1; default = 45 }
new UI { type = slider; label = "оранжевый угол, °"; variable = degorange; min = 15; max = 160; step = 1; default = 70 }
new UI { type = slider; label = "длина двух синих отрезков"; variable = armLen; min = 1; max = 5; step = 1; default = 4 }
new Angle { name = "da"; lines = (ua, ub) }
new Angle { name = "db"; lines = (vc, vd) }
draw Angle { name = "ab"; angle = "da" }
draw Angle { name = "cd"; angle = "db" }
Update { A.pos.x = -3.8 + armLen; B.pos.x = -3.8 + armLen * cos(degblue * pi / 180); B.pos.y = -1.7 + armLen * sin(degblue * pi / 180); D.pos.x = 3 + 3 * cos(degorange * pi / 180); D.pos.y = -1.7 + 3 * sin(degorange * pi / 180);
string cmp = "равен"; if (degblue > degorange) { cmp = "больше"; } else if (degblue < degorange) { cmp = "меньше"; }
info = "Синий = " + format(degblue, 0) + "°, оранжевый = " + format(degorange, 0) + "°. Синий " + cmp + " оранжевого. Видимая длина синих сторон = " + format(armLen, 0) + ".";
}
]
