[
description = "{info}"
field width = 9; field height = 9;
camera type = fixed;
float th = 1.2; float degrot = 90; float rr = 2; string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false }
new Curve { name = "circ"; type = parametric; x = "rr * cos(2 * pi * t)"; y = "rr * sin(2 * pi * t)"; }
new Curve { name = "arc"; type = parametric; x = "rr * cos(t * th)"; y = "rr * sin(t * th)"; color = #3b82f6; thickness = 4 }
new Point { name = "P"; pos = (1, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "угол в градусах"; variable = degrot; min = 0; max = 360; step = 1; default = 90 }
new UI { type = slider; label = "радиус"; variable = rr; min = 1; max = 4; step = 1; default = 2 }
Update {
  th = degrot * pi / 180; P.pos.x = rr * cos(th); P.pos.y = rr * sin(th);
  info = format(degrot,0) + "° = " + format(th,3) + " рад, r = " + format(rr,0) + ", длина дуги = " + format(rr * th,3) + ". Угол = длина дуги / радиус.";
}
]
