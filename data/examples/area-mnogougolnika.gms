[
description = "{info}"
field width = 12; field height = 10;
camera type = fixed;
string info = "";
new Point { name = "A"; pos = (-4, 2) }
new Point { name = "B"; pos = (3, 3) }
new Point { name = "C"; pos = (4, -3) }
new Point { name = "D"; pos = (-3, -2) }
new Line { name = "ab"; pos = (A, B) }
new Line { name = "bc"; pos = (B, C) }
new Line { name = "cd"; pos = (C, D) }
new Line { name = "da"; pos = (D, A) }
new Figure { name = "quad"; elements = (ab, bc, cd, da) }
draw Filling { name = "fill"; figure = "quad"; color = #3b82f6 }
new Line { name = "ac"; pos = (A,C); interact = false; color = #f59e0b }
new UI { type = button; label = "Трапеция площади 32"; action = "A.pos.x = -4; A.pos.y = -2; B.pos.x = 4; B.pos.y = -2; C.pos.x = 4; C.pos.y = 3; D.pos.x = -4; D.pos.y = 1" }
Function turn(ax,ay,bx,by,cx,cy) { return (bx-ax)*(cy-ay)-(by-ay)*(cx-ax); }
Update {
  float abc = turn(A.pos.x,A.pos.y,B.pos.x,B.pos.y,C.pos.x,C.pos.y);
  float bcd = turn(B.pos.x,B.pos.y,C.pos.x,C.pos.y,D.pos.x,D.pos.y);
  float cda = turn(C.pos.x,C.pos.y,D.pos.x,D.pos.y,A.pos.x,A.pos.y);
  float dab = turn(D.pos.x,D.pos.y,A.pos.x,A.pos.y,B.pos.x,B.pos.y);
  if (abc*bcd <= 0 || abc*cda <= 0 || abc*dab <= 0 || abs(abc) < 0.000001) {
    info = "**Эта модель сравнивает два способа на выпуклом четырёхугольнике.** Измени вершины так, чтобы углы не были развёрнутыми, а стороны не перекрещивались.";
  } else {
    float s2 = (A.pos.x * B.pos.y - B.pos.x * A.pos.y) + (B.pos.x * C.pos.y - C.pos.x * B.pos.y) + (C.pos.x * D.pos.y - D.pos.x * C.pos.y) + (D.pos.x * A.pos.y - A.pos.x * D.pos.y);
    float s = abs(s2)/2; float one = abs(abc)/2; float two = abs(cda)/2;
    info = "**По формуле Гаусса:** площадь ABCD = " + format(s,2) + ". **По диагонали AC:** складываем площади ABC и ACD: " + format(one,2) + " + " + format(two,2) + " = " + format(one+two,2) + ".";
  }
}
]
