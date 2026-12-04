
[
description = "{info}"
field width = 16;
field height = 10;
camera type = fixed;
string info = ""; float omegaR = sqrt(6);
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O"); color = #94a3b8 }
new Circle { name = "omega"; center = O; radius = omegaR; interact = false; color = #94a3b8; thickness = 1 }

int mode = 0; float h = 2; float c = 1.5; float r = 1.5;
new Point { name = "L1"; pos = (h, -5); dynamic = false; collision = false; active = false }
new Point { name = "L2"; pos = (h, 5); dynamic = false; collision = false; active = false }
new Point { name = "M"; pos = (h, 2); dynamic = false; collision = false; text = true("M"); color = #f59e0b }
new Point { name = "P"; pos = (1.5, 1.5); dynamic = false; collision = false; text = true("M′"); color = #2563eb }
new Point { name = "C"; pos = (c, 0); dynamic = false; collision = false; active = false }
new Line { name = "src"; pos = (L1, L2); color = #f59e0b; interact = false; thickness = 2 }
new Line { name = "imgBase"; pos = (L1, L2); active = false; interact = false }
draw InfLine { name = "imgLine"; edge = "imgBase"; color = #16a34a; thickness = 5; layer = 65 }
new Claster { name = "lineMode"; elements = (imgLine); active = false }
new Circle { name = "imgCircle"; center = C; radius = r; color = #7c3aed; interact = false; thickness = 3; active = mode != 2 }
new UI { type = button; label = "Расстояние 1"; action = "mode = 1; lineMode.active = false" }
new UI { type = button; label = "Прямая через O"; action = "mode = 2; lineMode.active = true" }
new UI { type = button; label = "Расстояние 2"; action = "mode = 0; lineMode.active = false" }
Update {
  h = 2;
  if (mode == 1) { h = 1; }
  if (mode == 2) { h = 0; }
  L1.pos.x = h; L2.pos.x = h; M.pos.x = h;
  float z = h * h + 4;
  P.pos.x = 6 * h / z; P.pos.y = 12 / z;
  if (mode == 2) { info = "Прямая через O переходит в ту же прямую без O. M′ = (0; 3)."; }
  else {
    c = 6 / (2 * h); r = c; C.pos.x = c;
    info = "Расстояние до прямой = " + format(h, 0) + "; радиус образа = " + format(r, 2) + ". Образ — окружность без O.";
  }
}

]
