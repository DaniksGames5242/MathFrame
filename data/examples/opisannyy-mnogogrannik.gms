[
description = "{info}"
field width = 12; field height = 12; field depth = 12;
show grid = false; show axes = false;
camera start rot = (35, 62);
camera start zoom = 1.15;
float a = 2; float b = 2.5; float c = 2; float rr = 2; string info = "";
new UI { type = slider; label = "половина ширины"; variable = a; min = 1; max = 3; step = 0.1; default = 2 }
new UI { type = slider; label = "половина высоты"; variable = b; min = 1; max = 3; step = 0.1; default = 2.5 }
new UI { type = slider; label = "половина глубины"; variable = c; min = 1; max = 3; step = 0.1; default = 2 }
draw Surface { name = "ball"; type = parametric; x = "rr * sin(pi * u) * cos(2 * pi * v)"; y = "rr * cos(pi * u)"; z = "rr * sin(pi * u) * sin(2 * pi * v)"; umin = 0; umax = 1; vmin = 0; vmax = 1; grid = 24; color = #3b82f6; opacity = 0.25 }
new Point3D { name = "O"; pos = (0,0,0); dynamic = false; collision = false; text = true("O"); color = #f59e0b }
new Point3D { name = "A"; pos = (0,0,0); dynamic = false; collision = false; text = true("A") }
new Point3D { name = "B"; pos = (0,0,0); dynamic = false; collision = false; text = true("B") }
new Point3D { name = "C"; pos = (0,0,0); dynamic = false; collision = false; text = true("C") }
new Point3D { name = "D"; pos = (0,0,0); dynamic = false; collision = false; text = true("D") }
new Point3D { name = "E"; pos = (0,0,0); dynamic = false; collision = false; text = true("E") }
new Point3D { name = "F"; pos = (0,0,0); dynamic = false; collision = false; text = true("F") }
new Point3D { name = "G"; pos = (0,0,0); dynamic = false; collision = false; text = true("G") }
new Point3D { name = "H"; pos = (0,0,0); dynamic = false; collision = false; text = true("H") }
new Line3D { name = "lAB"; pos = (A, B); interact = false; thickness = 3 }
new Line3D { name = "lBC"; pos = (B, C); interact = false; thickness = 3 }
new Line3D { name = "lCD"; pos = (C, D); interact = false; thickness = 3 }
new Line3D { name = "lDA"; pos = (D, A); interact = false; thickness = 3 }
new Line3D { name = "lEF"; pos = (E, F); interact = false; thickness = 3 }
new Line3D { name = "lFG"; pos = (F, G); interact = false; thickness = 3 }
new Line3D { name = "lGH"; pos = (G, H); interact = false; thickness = 3 }
new Line3D { name = "lHE"; pos = (H, E); interact = false; thickness = 3 }
new Line3D { name = "lAE"; pos = (A, E); interact = false; thickness = 3 }
new Line3D { name = "lBF"; pos = (B, F); interact = false; thickness = 3 }
new Line3D { name = "lCG"; pos = (C, G); interact = false; thickness = 3 }
new Line3D { name = "lDH"; pos = (D, H); interact = false; thickness = 3 }
new Point3D { name = "X"; pos = (0,0,0); dynamic = false; collision = false; color = #22c55e }
new Line3D { name = "dist0"; pos = (O, X); interact = false; thickness = 2; color = #22c55e }
new Point3D { name = "Y"; pos = (0,0,0); dynamic = false; collision = false; color = #22c55e }
new Line3D { name = "dist1"; pos = (O, Y); interact = false; thickness = 2; color = #22c55e }
new Point3D { name = "Z"; pos = (0,0,0); dynamic = false; collision = false; color = #22c55e }
new Line3D { name = "dist2"; pos = (O, Z); interact = false; thickness = 2; color = #22c55e }
Update {
  rr = min(a, b, c);
  A.pos.x = -a; A.pos.y = -b; A.pos.z = -c;
  B.pos.x = a; B.pos.y = -b; B.pos.z = -c;
  C.pos.x = a; C.pos.y = b; C.pos.z = -c;
  D.pos.x = -a; D.pos.y = b; D.pos.z = -c;
  E.pos.x = -a; E.pos.y = -b; E.pos.z = c;
  F.pos.x = a; F.pos.y = -b; F.pos.z = c;
  G.pos.x = a; G.pos.y = b; G.pos.z = c;
  H.pos.x = -a; H.pos.y = b; H.pos.z = c;
  X.pos.x = a; Y.pos.y = b; Z.pos.z = c;
  info = "**Описанный многогранник** — шар внутри тела касается всех его граней. У прямоугольной коробки центру нужно лежать посередине каждой пары противоположных граней. Расстояния до трёх пар — полуразмеры: " + format(a, 2) + ", " + format(b, 2) + ", " + format(c, 2) + ". У показанного шара радиус " + format(rr, 2) + " (наименьшее из этих расстояний). ";
  if (max(a,b,c) - rr < 0.000001) { info = info + "**Это куб:** шар касается всех шести граней."; }
  else { info = info + "**Шар не касается всех граней.** Чтобы касаться каждой пары, ему пришлось бы иметь разные радиусы."; }
}
]
