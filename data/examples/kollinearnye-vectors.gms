[
description = "{info}"
field width = 12; field height = 8;
camera type = fixed;
float lam = -1.5; string info = "";
new Point { name = "A"; pos = (-4, -1); pauseOnDrag = false }
new Point { name = "B"; pos = (-1, 1); pauseOnDrag = false }
new Point { name = "C"; pos = (1, -2); pauseOnDrag = false }
new Point { name = "D"; pos = (0, 0); dynamic = false; collision = false; color = #22c55e }
new Line { name = "ab"; pos = (A, B); color = #3b82f6 }
draw Vector { name = "vab"; edge = "ab" }
new Line { name = "cd"; pos = (C, D); color = #22c55e }
draw Vector { name = "vcd"; edge = "cd" }
new UI { type = slider; label = "коэффициент λ"; variable = lam; min = -3; max = 3; step = 0.1; default = -1.5 }
Update {
  float dx = B.pos.x - A.pos.x; float dy = B.pos.y - A.pos.y;
  D.pos.x = C.pos.x + lam * dx; D.pos.y = C.pos.y + lam * dy;
  string dir = "в ту же сторону"; if (lam < 0) { dir = "в противоположную сторону"; }
  string note = "Векторы ненулевые и коллинеарные: несущие прямые параллельны или совпадают, стрелки направлены " + dir + ".";
  if (abs(lam) < 0.000001 || dx * dx + dy * dy < 0.000000000001) {
    note = "CD — нулевой вектор: он коллинеарен любому вектору, но не имеет направления.";
  }
  info = "**Вектор CD = λ·AB** при λ = " + format(lam, 1) + ". " + note + "\n\n|CD| = |λ|·|AB| = " + format(abs(lam), 2) + "·|AB|.";
}
]
