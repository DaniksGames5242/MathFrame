[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed;
string info = "";
new Point { name = "A"; pos = (-4, -3) }
new Point { name = "B"; pos = (4, -3) }
new Point { name = "C"; pos = (0, 3) }
new Line { name = "ab"; pos = (A, B) }
new Line { name = "bc"; pos = (B, C) }
new Line { name = "ca"; pos = (C, A) }
new Figure { name = "tri"; elements = (ab, bc, ca) }
new Angle { name = "angA"; lines = (ab, ca) }
new Angle { name = "angB"; lines = (ab, bc) }
new Angle { name = "angC"; lines = (bc, ca) }
draw Angle { name = "arcA"; angle = "angA" }
draw Angle { name = "arcB"; angle = "angB" }
draw Angle { name = "arcC"; angle = "angC" }
float exactRight = 0;
new UI { type = button; label = "Построить прямой угол"; action = "exactRight = 1" }
Update {
  if (exactRight > 0) {
    C.pos.x = (A.pos.x + B.pos.x - B.pos.y + A.pos.y) / 2;
    C.pos.y = (A.pos.y + B.pos.y + B.pos.x - A.pos.x) / 2;
    exactRight = 0;
  }
  float det = (B.pos.x - A.pos.x) * (C.pos.y - A.pos.y) - (C.pos.x - A.pos.x) * (B.pos.y - A.pos.y);
  if (abs(det) < 0.0001) { info = "**Треугольник выродился:** три вершины лежат на одной прямой или совпали."; return; }
  float maxAngle = angA.measure;
  if (angB.measure > maxAngle) { maxAngle = angB.measure; }
  if (angC.measure > maxAngle) { maxAngle = angC.measure; }
  string vid = "остроугольный";
  if (abs(maxAngle - 90) < 0.0001) { vid = "прямоугольный"; }
  if (maxAngle > 90.0001) { vid = "тупоугольный"; }
  info = "**Углы треугольника ABC**: A = " + format(angA.measure, 2) + "°, B = " + format(angB.measure, 2) + "°, C = " + format(angC.measure, 2) + "°.\n\nСумма всегда равна 180°: сейчас треугольник " + vid + ".";
}
]
