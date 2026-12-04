[
description = "{info}"
field width = 14; field height = 10;
camera type = fixed;
string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Circle { name = "c"; center = O; radius = 3.5 }
new Point { name = "A"; circle = "c"; t = 0.05; text = true("A"); pauseOnDrag = false; collideWithPoints = false }
new Point { name = "B"; circle = "c"; t = 0.45; text = true("B"); pauseOnDrag = false; collideWithPoints = false }
new Point { name = "P"; circle = "c"; t = 0.75; text = true("P"); pauseOnDrag = false; collideWithPoints = false }
new Point { name = "M"; pos = (0, 3.5); dynamic = false; collision = false; size = 0; color = #3b82f6 }
new Line { name = "pa"; pos = (P, A) }
new Line { name = "pb"; pos = (P, B) }
new Line { name = "oa"; pos = (O, A); color = #f59e0b }
new Line { name = "ob"; pos = (O, B); color = #f59e0b }
new Angle { name = "insA"; lines = (pa, pb) }
draw Angle { name = "d1"; angle = "insA"; color = #3b82f6 }
draw Arc { name = "arc1"; type = ThreePoints; points = (A, M, B); color = #3b82f6; thickness = 3 }

Function forward(d) {
  if (d < 0) { return d + 2 * pi; }
  return d;
}
Update {
  float a = atan2(A.pos.y - O.pos.y, A.pos.x - O.pos.x);
  float b = atan2(B.pos.y - O.pos.y, B.pos.x - O.pos.x);
  float p = atan2(P.pos.y - O.pos.y, P.pos.x - O.pos.x);
  float ab = forward(b - a);
  float ap = forward(p - a);
  float am = a + ab / 2;
  float sweep = ab;
  if (ap < ab) { am = b + (2 * pi - ab) / 2; sweep = 2 * pi - ab; }
  float mx = O.pos.x + 3.5 * cos(am);
  float my = O.pos.y + 3.5 * sin(am);
  M.pos.x = mx; M.pos.y = my;
  if (pa.length < 0.0001 || pb.length < 0.0001 || min(ab, 2 * pi - ab) < 0.0001) {
    info = "Разведите точки A, B и P. Для ненулевых хорд нужны три разные точки.";
  } else {
    info = "**Вписанный угол ∠APB:** " + format(insA.measure, 1) + "°.\n\n**Дуга AB без точки P** выделена синим. Её мера: " + format(sweep * 180 / pi, 1) + "°. Это вдвое больше ∠APB. Если P переходит на другую дугу, в формуле участвует уже другая дуга AB.";
  }
}
]
