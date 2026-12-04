[
description = "{info}"

field width = 16;
field height = 12;
camera type = fixed;

// ---- ABCD — произвольный четырёхугольник (все вершины свободны). Внизу — проверка
// признаков явного определения квадрата: род (четырёхугольник) выполнен всегда,
// видовые отличия (равные стороны, прямые углы) — в зависимости от формы. ----
new Point { name = "A"; pos = (-5, -3.5) }
new Point { name = "B"; pos = (5, -3) }
new Point { name = "C"; pos = (4, 4) }
new Point { name = "D"; pos = (-4, 3.5) }

new Line { name = "ab"; pos = (A, B) }
new Line { name = "bc"; pos = (B, C) }
new Line { name = "cd"; pos = (C, D) }
new Line { name = "da"; pos = (D, A) }
new Figure { name = "abcd"; elements = (ab, bc, cd, da) }

new Angle { name = "angA"; lines = (ab, da) }
new Angle { name = "angB"; lines = (ab, bc) }
new Angle { name = "angC"; lines = (bc, cd) }
new Angle { name = "angD"; lines = (cd, da) }
draw Angle { name = "arcA"; angle = "angA" }
draw Angle { name = "arcB"; angle = "angB" }
draw Angle { name = "arcC"; angle = "angC" }
draw Angle { name = "arcD"; angle = "angD" }

new UI { name = "preset0"; type = button; label = "Прямоугольник 4 × 2"; action = "A.pos.x=-2; A.pos.y=-1; B.pos.x=2; B.pos.y=-1; C.pos.x=2; C.pos.y=1; D.pos.x=-2; D.pos.y=1" }
new UI { name = "preset1"; type = button; label = "Точный квадрат 4 × 4"; action = "A.pos.x=-2; A.pos.y=-2; B.pos.x=2; B.pos.y=-2; C.pos.x=2; C.pos.y=2; D.pos.x=-2; D.pos.y=2" }
string info = "";
Function turn(ax,ay,bx,by,cx,cy) { return (bx-ax)*(cy-by)-(by-ay)*(cx-bx); }

Update {
  float t1=turn(A.pos.x,A.pos.y,B.pos.x,B.pos.y,C.pos.x,C.pos.y);
  float t2=turn(B.pos.x,B.pos.y,C.pos.x,C.pos.y,D.pos.x,D.pos.y);
  float t3=turn(C.pos.x,C.pos.y,D.pos.x,D.pos.y,A.pos.x,A.pos.y);
  float t4=turn(D.pos.x,D.pos.y,A.pos.x,A.pos.y,B.pos.x,B.pos.y);
  bool valid=(min(t1,t2,t3,t4)>0.000001 || max(t1,t2,t3,t4)<-0.000001);
  if (!valid) { info="Квадрат выпуклый и имеет четыре различные вершины. В таком расположении вершины не образуют выпуклый простой четырёхугольник; проверка квадрата здесь не нужна."; }
  else {
  float s1 = ab.length; float s2 = bc.length; float s3 = cd.length; float s4 = da.length;
  float smax = max(max(s1, s2), max(s3, s4)); float smin = min(min(s1, s2), min(s3, s4));
  float eqSides = 0; if (smax - smin < 0.000001) { eqSides = 1; }
  float a1 = angA.measure; float a2 = angB.measure; float a3 = angC.measure; float a4 = angD.measure;
  float rightA = 0; if (abs(a1 - 90) < 0.000001 && abs(a2 - 90) < 0.000001 && abs(a3 - 90) < 0.000001 && abs(a4 - 90) < 0.000001) { rightA = 1; }

  info = "**Явное определение** называет ближайший род и видовое отличие: [квадрат] есть [четырёхугольник] с [равными сторонами] и [прямыми углами].\n\nABCD — четырёхугольник, род выполнен всегда.\n\n";
  if (eqSides == 1) { info = info + "Стороны равны: AB = BC = CD = DA ≈ " + format(s1, 2) + " — первый признак **выполнен**.\n\n"; }
  else { info = info + "Стороны не равны (AB = " + format(s1, 2) + ", BC = " + format(s2, 2) + ", CD = " + format(s3, 2) + ", DA = " + format(s4, 2) + ") — первый признак не выполнен.\n\n"; }
  if (rightA == 1) { info = info + "Все углы прямые — второй признак **выполнен**.\n\n"; }
  else { info = info + "Углы не все прямые (∠A = " + format(a1, 0) + "°, ∠B = " + format(a2, 0) + "°, ∠C = " + format(a3, 0) + "°, ∠D = " + format(a4, 0) + "°) — второй признак не выполнен.\n\n"; }
  if (eqSides == 1 && rightA == 1) { info = info + "Оба видовых отличия выполнены — по определению ABCD **квадрат**."; }
  else { info = info + "Не все видовые отличия выполнены — под определение квадрата ABCD не подходит, это просто четырёхугольник."; }
  }
}
]
