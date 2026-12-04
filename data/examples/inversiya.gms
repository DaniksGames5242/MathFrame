
[
description = "{info}"
field width = 16;
field height = 10;
camera type = fixed;
string info = ""; float omegaR = sqrt(6);
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O"); color = #94a3b8 }
new Circle { name = "omega"; center = O; radius = omegaR; interact = false; color = #94a3b8; thickness = 1 }

int mode = 0; float d = 4; float image = 1.5;
new Point { name = "M"; pos = (d, 0); dynamic = false; collision = false; text = true("M"); color = #f59e0b; active = mode < 3 }
new Point { name = "P"; pos = (image, 0); dynamic = false; collision = false; text = true("M′"); color = #2563eb; active = mode != 2 && mode != 3 }
new Line { name = "ray"; pos = (O, M); interact = false; active = mode < 3 }
new UI { type = button; label = "Снаружи"; action = "mode = 0" }
new UI { type = button; label = "Внутри"; action = "mode = 1" }
new UI { type = button; label = "На окружности"; action = "mode = 2" }
new UI { type = button; label = "В центре O"; action = "mode = 3" }
Update {
  if (mode == 3) { info = "M = O: образ не определён. На ноль делить нельзя."; }
  else {
    d = 4;
    if (mode == 1) { d = 1.5; }
    if (mode == 2) { d = sqrt(6); }
    image = 6 / d;
    M.pos.x = d; P.pos.x = image;
    info = "OM = " + format(d, 2) + "; OM′ = " + format(image, 2) + "; произведение = " + format(d * image, 2) + ".";
    if (mode == 2) { info = info + " M = M′: точка неподвижна."; }
  }
}

]
