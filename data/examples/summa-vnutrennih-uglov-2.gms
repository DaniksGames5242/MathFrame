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
new Angle { name = "angA"; lines = (ab, da) }
new Angle { name = "angB"; lines = (ab, bc) }
new Angle { name = "angC"; lines = (bc, cd) }
new Angle { name = "angD"; lines = (cd, da) }
draw Angle { name = "arcA"; angle = "angA" }
draw Angle { name = "arcB"; angle = "angB" }
draw Angle { name = "arcC"; angle = "angC" }
draw Angle { name = "arcD"; angle = "angD" }
Function orient(P,Q,R) { return (Q.pos.x-P.pos.x)*(R.pos.y-P.pos.y)-(Q.pos.y-P.pos.y)*(R.pos.x-P.pos.x); }
Function crosses(P,Q,R,S) { return orient(P,Q,R)*orient(P,Q,S)<0 && orient(R,S,P)*orient(R,S,Q)<0; }
Function validQ() {
  if (abs(orient(A,B,C))<0.00001 || abs(orient(B,C,D))<0.00001 || abs(orient(C,D,A))<0.00001 || abs(orient(D,A,B))<0.00001) { return false; }
  return !crosses(A,B,C,D) && !crosses(B,C,D,A);
}
Function signedAreaQ() { return orient(A,B,C) + orient(A,C,D); }
Function reflexQ(P,Q,R) { return orient(P,Q,R)*signedAreaQ()<0; }
float shapePreset = 0;
new UI { type = button; label = "Невыпуклый четырёхугольник"; action = "shapePreset = 1" }
Update {
  if (shapePreset > 0) { A.pos.x = -4; A.pos.y = -3; B.pos.x = 4; B.pos.y = -3; C.pos.x = 0; C.pos.y = -1; D.pos.x = -4; D.pos.y = 3;  shapePreset = 0; }
  if (!validQ()) { info = "**Простой четырёхугольник не получился:** контур пересекается или вырожден."; return; }
  float a=angA.measure; float b=angB.measure; float c=angC.measure; float d=angD.measure;
  if (reflexQ(D,A,B)) { a=360-a; } if (reflexQ(A,B,C)) { b=360-b; } if (reflexQ(B,C,D)) { c=360-c; } if (reflexQ(C,D,A)) { d=360-d; }
  info = "**Внутренние углы ABCD:** A = " + format(a,2) + "°, B = " + format(b,2) + "°, C = " + format(c,2) + "°, D = " + format(d,2) + "°. Сумма = " + format(a+b+c+d,2) + "°. Входящий угол больше 180°; маленькие дуги на чертеже обозначают меньшие углы между лучами.";
}
]
