[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
drag smoothing = 0;
string info = "";
show grid = true;
show axes = true;
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; text = true("O") }
new Point { name = "P"; pos = (0, 0); dynamic = false; collision = false; text = true("P") }
new Point { name = "L"; pos = (0, 0); dynamic = false; collision = false; active = false }
new Point { name = "R"; pos = (0, 0); dynamic = false; collision = false; active = false }
new Line { name = "line"; pos = (L, R); color = #3b82f6; interact = false }
new Line { name = "normal"; pos = (O, P); color = #f59e0b; interact = false }

float p = 4; float alpha = 0.5;
new UI { type = slider; label = "расстояние p"; variable = p; min = 0; max = 6; step = 0.1; default = 4 }
new UI { type = slider; label = "угол нормали α, радианы"; variable = alpha; min = 0; max = 6.2; step = 0.1; default = 0.5 }
Update {
  float nx = cos(alpha); float ny = sin(alpha);
  P.pos.x = p*nx; P.pos.y = p*ny;
  L.pos.x = P.pos.x + 22*ny; L.pos.y = P.pos.y - 22*nx;
  R.pos.x = P.pos.x - 22*ny; R.pos.y = P.pos.y + 22*nx;
  info = "**x·cos(α) + y·sin(α) = p.** При α = " + format(alpha,2) + " рад расстояние от O до прямой " + format(p,1) + ".";
  if (abs(alpha) < 0.000001) { info = info + " При таком угле получается вертикальная прямая x = " + format(p,1) + "."; }
  if (abs(p) < 0.000001) { info = info + " Прямая проходит через начало координат."; }
}

]
