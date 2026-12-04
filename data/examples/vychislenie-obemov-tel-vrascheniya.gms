[
description = "{info}"
field width = 12; field height = 9; field depth = 9;
show grid = false; show axes = false;
camera start rot = (35, 67); camera start zoom = 1.23;
float b = 4; float q = 0.5; float at = 2; float rs = 1.8; string info = "";
draw Surface { name = "solid"; type = parametric; x = "-3 + b*u"; y = "(1 + 0.4*b*u)*cos(2*pi*v)"; z = "(1 + 0.4*b*u)*sin(2*pi*v)"; umin = 0; umax = 1; vmin = 0; vmax = 1; grid = 24; color = #3b82f6; opacity = 0.28 }
draw Surface { name = "slice"; type = parametric; x = "-3 + at"; y = "rs*u*cos(2*pi*v)"; z = "rs*u*sin(2*pi*v)"; umin = 0; umax = 1; vmin = 0; vmax = 1; grid = 20; color = #f59e0b; opacity = 0.72 }
new Point3D { name = "O"; pos = (-3, 0, 0); dynamic = false; collision = false; text = true("0") }
new Point3D { name = "B"; pos = (1, 0, 0); dynamic = false; collision = false; text = true("b") }
new Line3D { name = "axisX"; pos = (O,B); interact = false; color = #3b82f6 }
new UI { type = slider; label = "конец отрезка b"; variable = b; min = 0.5; max = 6; step = 0.1; default = 4 }
new UI { type = slider; label = "доля оси до сечения"; variable = q; min = 0; max = 1; step = 0.05; default = 0.5 }
Update {
  at = q*b; rs = 1+0.4*at; B.pos.x = -3+b;
  float rb = 1+0.4*b;
  float vol = pi * b * (1 + rb + rb*rb)/3;
  info = "**Объём тела вращения** области между y = 1 + 0,4x и осью Ox на [0; b]. При b = " + format(b,2) + " радиус сечения при b = " + format(rb,2) + ". V = π∫₀ᵇ(1 + 0,4x)² dx ≈ " + format(vol,2) + ".";
  info = info + " Жёлтый круг при x = " + format(at,2) + " имеет радиус " + format(rs,2) + " и площадь " + format(pi*rs*rs,2) + ".";
}
]
