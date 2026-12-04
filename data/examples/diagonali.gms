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
new Line { name = "bd"; pos = (B, D); color = #f59e0b }
Function orient(P,Q,R) { return (Q.pos.x-P.pos.x)*(R.pos.y-P.pos.y)-(Q.pos.y-P.pos.y)*(R.pos.x-P.pos.x); }
Function crosses(P,Q,R,S) { return orient(P,Q,R)*orient(P,Q,S)<0 && orient(R,S,P)*orient(R,S,Q)<0; }
Function validQ() {
  if (abs(orient(A,B,C))<0.00001 || abs(orient(B,C,D))<0.00001 || abs(orient(C,D,A))<0.00001 || abs(orient(D,A,B))<0.00001) { return false; }
  return !crosses(A,B,C,D) && !crosses(B,C,D,A);
}
Function signedAreaQ() { return orient(A,B,C) + orient(A,C,D); }
Function reflexQ(P,Q,R) { return orient(P,Q,R)*signedAreaQ()<0; }
float shapePreset = 0;
new UI { type = button; label = "Прямоугольник 4 × 3"; action = "shapePreset = 1" }
Update {
  if (shapePreset > 0) { A.pos.x = -2; A.pos.y = -1.5; B.pos.x = 2; B.pos.y = -1.5; C.pos.x = 2; C.pos.y = 1.5; D.pos.x = -2; D.pos.y = 1.5;  shapePreset = 0; }
  if (!validQ()) { info = "**Простой четырёхугольник не получился:** контур пересекается или вырожден."; return; }
  info = "**Диагонали четырёхугольника ABCD** — отрезки AC (синий) и BD (оранжевый), соединяющие противоположные вершины.\n\nAC = " + format(ac.length, 2) + ", BD = " + format(bd.length, 2) + ".";
  if (reflexQ(D,A,B) || reflexQ(B,C,D)) { info = info + " AC — внутренняя диагональ, BD выходит за границу фигуры."; }
  else if (reflexQ(A,B,C) || reflexQ(C,D,A)) { info = info + " BD — внутренняя диагональ, AC выходит за границу фигуры."; }
  else { info = info + " Обе диагонали внутренние."; }
}
]
