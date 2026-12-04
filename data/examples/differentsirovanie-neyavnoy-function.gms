[
description = "{info}"
field width = 16; field height = 10;
camera type = fixed; drag smoothing = 0;
float t = 45; string info = "";
new Point { name = "O"; pos = (0, 0); dynamic = false; collision = false; active = false }
new Circle { name = "c"; center = O; radius = 4 }
new Point { name = "P"; pos = (2.828, 2.828); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (1.414, 4.242); dynamic = false; collision = false; color = #f59e0b; active = false }
new Point { name = "R"; pos = (4.242, 1.414); dynamic = false; collision = false; color = #f59e0b; active = false }
new Line { name = "tan"; pos = (Q,R); color = #22c55e }
new UI { type = slider; label = "положение точки на окружности"; variable = t; min = 0; max = 360; step = 15; default = 45 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  float r = t*3.141592653589793/180;
  float x = 4*cos(r); float y = 4*sin(r);
  P.pos.x = x; P.pos.y = y;
  Q.pos.x = x-2*sin(r); Q.pos.y = y+2*cos(r);
  R.pos.x = x+2*sin(r); R.pos.y = y-2*cos(r);
  string sl = "касательная вертикальна, конечной dy/dx нет.";
  if (abs(y) > 0.000001) { sl = "dy/dx = −x/y ≈ " + num(-x/y,3) + "."; }
  info = "x² + y² = 16. Дифференцируем: 2x + 2y·y′ = 0. При угле " + num(t,0) + "° " + sl;
}
]
