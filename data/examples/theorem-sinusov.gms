[
description = "{info}"
field width = 16; field height = 12;
camera type = fixed;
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
new Angle { name = "angC"; lines = (bc, ca) }
draw Angle { angle = "angA"; count = 1 }
draw Angle { angle = "angB"; count = 1 }
draw Angle { angle = "angC"; count = 1 }
Update {
  float sp = 3.14159265 / 180;
  float sa = sin(angA.measure * sp); float sb = sin(angB.measure * sp); float sc = sin(angC.measure * sp);
  if (min(sa, min(sb, sc)) < 0.005) {
    info = "Точки почти на одной прямой. Для вырожденного треугольника отношения с синусом угла не определены.";
  } else {
    float k1 = bc.length / sa; float k2 = ca.length / sb; float k3 = ab.length / sc;
    info = "Отношения сторона / синус противолежащего угла: BC/sin A = " + format(k1, 2) + ", CA/sin B = " + format(k2, 2) + ", AB/sin C = " + format(k3, 2) + ". Общее отношение равно 2R = " + format((k1 + k2 + k3) / 3, 2) + ", где R = " + format((k1 + k2 + k3) / 6, 2) + " — радиус описанной окружности.";
  }
}
]
