[
description = "{info}"
field width = 9; field height = 9; field depth = 9;
show grid = false; show axes = false;
camera start rot = (35, 38); camera start zoom = 1.35;
float a = 60; float co = 0.5; float si = 0.866; string info = "";
new UI { type = slider; label = "Поворот второго меридиана"; variable = a; min = 0; max = 90; step = 5; default = 60 }
draw Surface { name = "sph"; type = parametric; x = "3*sin(pi*u)*cos(6.283185*v)"; y = "3*cos(pi*u)"; z = "3*sin(pi*u)*sin(6.283185*v)"; umin = 0; umax = 1; vmin = 0; vmax = 1; grid = 18; color = #3b82f6; opacity = 0.10 }
new Curve3D { name = "g1"; type = parametric; x = "3*sin(6.283185*t)"; y = "3*cos(6.283185*t)"; z = "0"; segments = 72; thickness = 4; color = #3b82f6 }
new Curve3D { name = "g2"; type = parametric; x = "3*sin(6.283185*t)*co"; y = "3*cos(6.283185*t)"; z = "3*sin(6.283185*t)*si"; segments = 72; thickness = 4; color = #f59e0b; active = a > 0 }
new Point3D { name = "N"; pos = (0,3,0); dynamic = false; collision = false; color = #22c55e; text = true("X"); active = a > 0 }
new Point3D { name = "S"; pos = (0,-3,0); dynamic = false; collision = false; color = #22c55e; text = true("−X"); active = a > 0 }
Update {
  co = cos(a*0.0174532925199433); si = sin(a*0.0174532925199433);
  if (a == 0) { info = "Поворот 0°: меридианы совпадают. Это одна и та же эллиптическая прямая."; }
  else { info = "Поворот " + format(a,0) + "°: у разных больших окружностей две противоположные общие точки X и −X на сфере. В эллиптической плоскости это одна общая точка."; }
}
]
