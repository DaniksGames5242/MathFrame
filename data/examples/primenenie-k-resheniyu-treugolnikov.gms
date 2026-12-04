[
description = "{info}"
field width = 16; field height = 12;
camera type = fixed;
new UI { name = "btnPreset"; type = button; label = "Тупой угол B"; action = "A.pos.x = 1; A.pos.y = 3; B.pos.x = -1; B.pos.y = 0; C.pos.x = -4; C.pos.y = 0" }
string info = "";
new Point { name = "A"; pos = (-1, 4) }
new Point { name = "B"; pos = (-6, -4) }
new Point { name = "C"; pos = (6, -4) }
new Line { name = "ab"; pos = (A, B) }
new Line { name = "bc"; pos = (B, C) }
new Line { name = "ca"; pos = (C, A) }
new Figure { name = "t"; elements = (ab, bc, ca) }
new Angle { name = "angA"; lines = (ab, ca) }
new Angle { name = "angB"; lines = (ab, bc) }
draw Angle { angle = "angA"; count = 1 }
draw Angle { angle = "angB"; count = 1 }
Update {
  float rA = pi * angA.measure / 180;
  float b = ca.length; float c = ab.length;
  float area2 = abs((B.pos.x-A.pos.x)*(C.pos.y-A.pos.y)-(B.pos.y-A.pos.y)*(C.pos.x-A.pos.x));
  if (area2 < 0.000001) { info = "**Треугольник не определён:** вершины совпадают или лежат на одной прямой."; }
  else {
    float a1 = sqrt(max(0,b*b+c*c-2*b*c*cos(rA)));
    float cs = (a1*a1+c*c-b*b)/(2*a1*c);
    float b1 = acos(max(-1,min(1,cs)))*180/pi;
    info = "**Теорема косинусов:** по сторонам AB и AC и углу между ними находим BC = " + format(a1,2) + " (на чертеже " + format(bc.length,2) + "). Затем снова используем теорему косинусов для всех трёх сторон: угол B = " + format(b1,0) + "° (на чертеже " + format(angB.measure,0) + "°), угол C = 180° − A − B.";
  }
}
]
