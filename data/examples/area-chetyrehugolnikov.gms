[
description = "{info}"
field width = 16; field height = 12;
camera type = fixed;
string info = "";
new Point { name = "A"; pos = (-5, 3) }
new Point { name = "B"; pos = (4, 4) }
new Point { name = "C"; pos = (5, -3) }
new Point { name = "D"; pos = (-4, -4) }
new Line { name = "ab"; pos = (A, B) }
new Line { name = "bc"; pos = (B, C) }
new Line { name = "cd"; pos = (C, D) }
new Line { name = "da"; pos = (D, A) }
new Figure { name = "q"; elements = (ab, bc, cd, da) }
new Line { name = "ac"; pos = (A, C); color = #3b82f6 }
Function turn(ax, ay, bx, by, cx, cy) { return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); }
Update {
  float abc = turn(A.pos.x,A.pos.y,B.pos.x,B.pos.y,C.pos.x,C.pos.y);
  float bcd = turn(B.pos.x,B.pos.y,C.pos.x,C.pos.y,D.pos.x,D.pos.y);
  float cda = turn(C.pos.x,C.pos.y,D.pos.x,D.pos.y,A.pos.x,A.pos.y);
  float dab = turn(D.pos.x,D.pos.y,A.pos.x,A.pos.y,B.pos.x,B.pos.y);
  float first = abs(abc) / 2; float second = abs(cda) / 2;
  info = "**Площадь четырёхугольника ABCD** = " + format(first + second, 2) + ". Диагональ AC делит его на два треугольника: S(ABC) = " + format(first, 2) + ", S(ACD) = " + format(second, 2) + ".";
  if (abc * bcd <= 0 || abc * cda <= 0 || abc * dab <= 0) { info = "**Эта модель показывает выпуклый четырёхугольник.** В текущей фигуре есть вогнутый угол, совпавшие вершины или пересечение сторон; разбиение по AC здесь не используется."; }
}
]
