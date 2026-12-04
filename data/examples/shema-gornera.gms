[
description = "{info}"
field width = 17; field height = 14;
camera type = fixed; drag smoothing = 0;
float a = 1;
string info = "";
func f(x) = 2*x*x*x - 3*x + 1;
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; grid = true; color = #3b82f6; thickness = 3 }
new Point { name = "P"; pos = (1, 0); dynamic = false; collision = false; color = #f59e0b }
new UI { type = slider; label = "подстановка x = a"; variable = a; min = -2; max = 2; step = 1; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float b2 = 2; float b1 = b2*a; float b0 = b1*a - 3; float r = b0*a+1;
P.pos.x = a; P.pos.y = r;
info = "Горнер для (2, 0, −3, 1) при a = " + num(a,0) + ": b₂ = 2, b₁ = " + num(b1,0) + ", b₀ = " + num(b0,0) + ", остаток P(a) = " + num(r,0) + ". Частное при делении на (x" + term(-a,0) + ") имеет коэффициенты " + num(b2,0) + ", " + num(b1,0) + ", " + num(b0,0) + ".";

}
]
