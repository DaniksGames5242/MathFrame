
[
description = "{info}"
field width = 16;
field height = 10;
camera type = fixed;
string info = ""; float omegaR = sqrt(6);
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O"); color = #94a3b8 }
new Circle { name = "omega"; center = O; radius = omegaR; interact = false; color = #94a3b8; thickness = 1 }

int mode = 0; float r = 1; float c = 2.25; float q = 0.75;
new Point { name = "S"; pos = (3, 0); dynamic = false; collision = false; text = true("S"); color = #f59e0b }
new Point { name = "M"; pos = (4, 0); dynamic = false; collision = false; text = true("M"); color = #f59e0b }
new Point { name = "P"; pos = (1.5, 0); dynamic = false; collision = false; text = true("M′"); color = #2563eb }
new Point { name = "C"; pos = (c, 0); dynamic = false; collision = false; active = false }
new Circle { name = "src"; center = S; radius = r; color = #f59e0b; interact = false; thickness = 3 }
new Circle { name = "imgCircle"; center = C; radius = q; color = #7c3aed; interact = false; thickness = 3; active = mode != 1 }
new Point { name = "L1"; pos = (1, -4); dynamic = false; collision = false; active = false }
new Point { name = "L2"; pos = (1, 4); dynamic = false; collision = false; active = false }
new Line { name = "imgBase"; pos = (L1, L2); active = false; interact = false }
draw InfLine { name = "imgLine"; edge = "imgBase"; color = #16a34a; thickness = 5; layer = 65 }
new Claster { name = "lineMode"; elements = (imgLine); active = false }
new UI { type = button; label = "O на окружности"; action = "mode = 1; lineMode.active = true" }
new UI { type = button; label = "O внутри"; action = "mode = 2; lineMode.active = false" }
new UI { type = button; label = "O снаружи"; action = "mode = 0; lineMode.active = false" }
Update {
  r = 1;
  if (mode == 1) { r = 3; }
  if (mode == 2) { r = 4; }
  M.pos.x = 3 + r; P.pos.x = 6 / (3 + r);
  if (mode == 1) { info = "O лежит на окружности, и у O нет образа. Образ остальных точек — прямая x = 1."; }
  else {
    float delta = 9 - r * r; c = 18 / delta; q = 6 * r / abs(delta); C.pos.x = c;
    string side = "справа от O";
    if (c < 0) { side = "слева от O"; }
    info = "Образ — окружность. Центр " + side + "; радиус " + format(q, 2) + ".";
  }
}

]
