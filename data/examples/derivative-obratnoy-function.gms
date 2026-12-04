[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed; drag smoothing = 0;
float x0 = 1; float c = 1; string info = "";
func f(x) = x * x * x + c*x;
draw Function { name = "gr"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1, 2); dynamic = false; collision = false; color = #f59e0b }
new Curve { name = "inv"; type = parametric; x = "(-2+4*t)*(-2+4*t)*(-2+4*t)+c*(-2+4*t)"; y = "-2+4*t"; color = #22c55e; thickness = 3 }
new Point { name = "Q"; pos = (2,1); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "точка x₀"; variable = x0; min = -2; max = 2; step = 0.05; default = 1 }
new UI { type = slider; label = "коэффициент c"; variable = c; min = 0; max = 1; step = 1; default = 1 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  P.pos.x = x0; P.pos.y = f(x0); Q.pos.x = P.pos.y; Q.pos.y = x0;
  float fp = 3*x0*x0+c;
  if (fp == 0) { info = "f(x)=x³ при c=0. В нуле f′(0)=0. Для обратной кубического корня в нуле конечной производной нет; формулу 1/f′ применять нельзя."; }
  else { info = "Для f(x)=x³+cx: x₀ = " + num(x0,2) + ", y₀ = " + num(f(x0),2) + ", f′(x₀) = " + num(fp,2) + ". Производная обратной в y₀ ≈ " + num(1/fp,3) + "."; }
}
]
