[
description = "{info}"
field width = 14; field height = 9;
camera type = fixed;
string info = "";
new Point { name = "A"; pos = (-6, -1) }
new Point { name = "B"; pos = (-3, 3) }
new Point { name = "C"; pos = (0, -1.5) }
new Point { name = "D"; pos = (3, 3) }
new Point { name = "E"; pos = (6, -1) }
new Line { name = "ab"; pos = (A, B); color = #3b82f6; thickness = 3 }
new Line { name = "bc"; pos = (B, C); color = #3b82f6; thickness = 3 }
new Line { name = "cd"; pos = (C, D); color = #3b82f6; thickness = 3 }
new Line { name = "de"; pos = (D, E); color = #3b82f6; thickness = 3 }
Function turn(ax,ay,bx,by,cx,cy) { return (bx-ax)*(cy-ay)-(by-ay)*(cx-ax); }
Function side(a,b,c) { return (a>0.000001 && b>0.000001 && c>0.000001) || (a < -0.000001 && b < -0.000001 && c < -0.000001); }
Update {
  float a = side(turn(A.pos.x,A.pos.y,B.pos.x,B.pos.y,C.pos.x,C.pos.y),turn(A.pos.x,A.pos.y,B.pos.x,B.pos.y,D.pos.x,D.pos.y),turn(A.pos.x,A.pos.y,B.pos.x,B.pos.y,E.pos.x,E.pos.y));
  float b = side(turn(B.pos.x,B.pos.y,C.pos.x,C.pos.y,A.pos.x,A.pos.y),turn(B.pos.x,B.pos.y,C.pos.x,C.pos.y,D.pos.x,D.pos.y),turn(B.pos.x,B.pos.y,C.pos.x,C.pos.y,E.pos.x,E.pos.y));
  float c = side(turn(C.pos.x,C.pos.y,D.pos.x,D.pos.y,A.pos.x,A.pos.y),turn(C.pos.x,C.pos.y,D.pos.x,D.pos.y,B.pos.x,B.pos.y),turn(C.pos.x,C.pos.y,D.pos.x,D.pos.y,E.pos.x,E.pos.y));
  float d = side(turn(D.pos.x,D.pos.y,E.pos.x,E.pos.y,A.pos.x,A.pos.y),turn(D.pos.x,D.pos.y,E.pos.x,E.pos.y,B.pos.x,B.pos.y),turn(D.pos.x,D.pos.y,E.pos.x,E.pos.y,C.pos.x,C.pos.y));
  string res = "не образует строго выпуклую цепочку: есть лишние точки на прямой звена или по обе её стороны";
  if (a && b && c && d) { res = "выпуклая: у каждого звена все остальные вершины с одной стороны"; }
  info = "Ломаная ABCDE сейчас **" + res + "**.";
}
]
