[
description = "{info}"
field width = 14; field height = 12;
camera type = fixed;
string info = "";
new Point { name = "A"; pos = (0, 5) }
new Point { name = "B"; pos = (5, 1) }
new Point { name = "C"; pos = (3, -5) }
new Point { name = "D"; pos = (-3, -5) }
new Point { name = "E"; pos = (-5, 1) }
new Line { name = "ab"; pos = (A, B) }
new Line { name = "bc"; pos = (B, C) }
new Line { name = "cd"; pos = (C, D) }
new Line { name = "de"; pos = (D, E) }
new Line { name = "ea"; pos = (E, A) }
new Figure { name = "poly"; elements = (ab, bc, cd, de, ea) }
Function cr(p, q, r) { return (q.pos.x - p.pos.x) * (r.pos.y - q.pos.y) - (q.pos.y - p.pos.y) * (r.pos.x - q.pos.x); }

Function onSegment(p, q, r) {
  return r.pos.x >= min(p.pos.x,q.pos.x) - 0.000001 && r.pos.x <= max(p.pos.x,q.pos.x) + 0.000001 && r.pos.y >= min(p.pos.y,q.pos.y) - 0.000001 && r.pos.y <= max(p.pos.y,q.pos.y) + 0.000001;
}
Function crossSegments(p, q, r, s) {
  float a = cr(p, q, r); float b = cr(p, q, s); float c = cr(r, s, p); float e = cr(r, s, q);
  if (abs(a) < 0.000001 && onSegment(p, q, r)) { return true; }
  if (abs(b) < 0.000001 && onSegment(p, q, s)) { return true; }
  if (abs(c) < 0.000001 && onSegment(r, s, p)) { return true; }
  if (abs(e) < 0.000001 && onSegment(r, s, q)) { return true; }
  return ((a < 0 && b > 0) || (a > 0 && b < 0)) && ((c < 0 && e > 0) || (c > 0 && e < 0));
}
Function areaTerm(p, q) { return p.pos.x * q.pos.y - p.pos.y * q.pos.x; }
Function append(v, name) { if (v == "") { return name; } return v + ", " + name; }
Update {
  float s1 = cr(A, B, C); float s2 = cr(B, C, D); float s3 = cr(C, D, E); float s4 = cr(D, E, A); float s5 = cr(E, A, B);
  float area2 = areaTerm(A, B) + areaTerm(B, C) + areaTerm(C, D) + areaTerm(D, E) + areaTerm(E, A);
  float crossing = 0;
  if (crossSegments(A,B,C,D) || crossSegments(A,B,D,E) || crossSegments(B,C,D,E) || crossSegments(B,C,E,A) || crossSegments(C,D,E,A)) { crossing = 1; }
  string res = "выпуклый — вогнутых вершин нет: направление поворота при обходе не меняется";
  if (crossing > 0.5) {
    res = "самопересекающийся: несоседние стороны пересеклись или соприкоснулись. Это не простой многоугольник; выпуклость здесь не определяем";
  } else if (abs(area2) < 0.000001 || abs(s1) < 0.000001 || abs(s2) < 0.000001 || abs(s3) < 0.000001 || abs(s4) < 0.000001 || abs(s5) < 0.000001) {
    res = "вырожденный случай: совпали точки или соседние стороны лежат на одной прямой";
  } else {
    string v = "";
    if (s5 * area2 < 0) { v = append(v, "A"); }
    if (s1 * area2 < 0) { v = append(v, "B"); }
    if (s2 * area2 < 0) { v = append(v, "C"); }
    if (s3 * area2 < 0) { v = append(v, "D"); }
    if (s4 * area2 < 0) { v = append(v, "E"); }
    if (v != "") { res = "невыпуклый: внутренний угол больше 180° в отмечаемых вершинах " + v; }
  }
  info = "Пятиугольник ABCDE сейчас **" + res + "**.";
}
]
