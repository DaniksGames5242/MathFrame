[
description = "{info}"
field width = 20; field height = 12;
camera type = fixed;
float k = 2; string info = "";
func f(x) = x * x;
func g(x) = (k * x) * (k * x);
func h(x) = k * x * x;
draw Function { name = "g0"; f = "f"; xmin = -10; xmax = 10; grid = true; color = #f59e0b; thickness = 2 }
draw Function { name = "g1"; f = "g"; xmin = -10; xmax = 10; color = #3b82f6; thickness = 3 }
draw Function { name = "g2"; f = "h"; xmin = -10; xmax = 10; color = #16a34a; thickness = 3 }
new UI { type = slider; label = "k"; variable = k; min = 0.5; max = 3; step = 0.1; default = 2 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  info = "f(x) = x², g(x) = " + format(k,1) + "·x. Синий график f(g(x)), зелёный g(f(x)). При x = 2: f(g(2)) = " + format(4*k*k,1) + ", g(f(2)) = " + format(4*k,1) + ".";
}
]
