[
description = "{info}"
field width = 16; field height = 12;
camera type = fixed;
drag smoothing = 0;
new Point { name = "A"; pos = (-6, -3); text = true("A"); dynamic = false; collision = false }
new Point { name = "B"; pos = (5, -3); text = true("B"); dynamic = false; collision = false }
new Point { name = "C"; pos = (-0.5, 2.5); text = true("C"); dynamic = false; collision = false }
new Line { name = "ab"; pos = (A, B) }
new Line { name = "bc"; pos = (B, C) }
new Line { name = "ca"; pos = (C, A) }
new Figure { name = "abc"; elements = (ab, bc, ca) }
new Angle { name = "angC"; lines = (ca, bc) }
new Angle { name = "angA"; lines = (ab, ca) }
new Angle { name = "angB"; lines = (ab, bc) }
draw Angle { name = "arcC"; angle = "angC" }
draw Angle { name = "arcA"; angle = "angA" }
draw Angle { name = "arcB"; angle = "angB" }
string info = "";
float theta = 90;
new UI { type = slider; label = "положение вершины C на полуокружности"; variable = theta; min = 15; max = 165; step = 1; default = 90 }
Update {
  C.pos.x = -0.5 + 5.5 * cos(theta * pi / 180);
  C.pos.y = -3 + 5.5 * sin(theta * pi / 180);
  info = "**Гипотенуза AB** = " + format(ab.length, 2) + " — самая длинная сторона, лежит против прямого угла C = " + format(angC.measure, 0) + "°.\n\n**Катеты:** CA = " + format(ca.length, 2) + ", CB = " + format(bc.length, 2) + ".\n\n**Острые углы дополняют друг друга:** ∠A = " + format(angA.measure, 0) + "°, ∠B = " + format(angB.measure, 0) + "°, ∠A + ∠B = " + format(angA.measure + angB.measure, 0) + "°.\n\n**Теорема Пифагора:** AB² = " + format(ab.length * ab.length, 1) + ", CA² + CB² = " + format(ca.length * ca.length + bc.length * bc.length, 1) + ".";
}
]
