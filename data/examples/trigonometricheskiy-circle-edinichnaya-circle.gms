[
description = "{info}"
field width = 6; field height = 6;
camera type = fixed; drag smoothing = 0;
float th = 0; float d = 0; string info = "";
show axes = true; show grid = true;
new Curve { name = "circ"; type = parametric; x = "cos(6.283185307179586 * t)"; y = "sin(6.283185307179586 * t)"; }
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false }
new Point { name = "P"; pos = (1, 0); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Px"; pos = (1, 0); dynamic = false; collision = false; color = #3b82f6 }
new Line { name = "rad"; pos = (O, P); }
new Line { name = "proj"; pos = (P, Px); }
new UI { type = slider; label = "угол θ (в градусах)"; variable = d; min = -360; max = 360; step = 15; default = 0 }
Function num(x, n) { if (abs(x) < 0.5 * pow(10,-n)) { return format(0,n); } if (x < 0) { return "−" + format(-x,n); } return format(x,n); }
Update {
  th = d * 3.141592653589793 / 180;
  P.pos.x = cos(th); P.pos.y = sin(th); Px.pos.x = cos(th); Px.pos.y = 0;
  info = "θ = " + num(d,0) + "° ≈ " + num(th,3) + " рад. Координаты P ≈ (" + num(cos(th),3) + "; " + num(sin(th),3) + "), где P = (cos θ; sin θ).";
}
]
