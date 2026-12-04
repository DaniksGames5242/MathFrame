[
description = "{info}"
field width = 12.6; field height = 8;
camera type = fixed; drag smoothing = 0;
float b = 2; string info = "";
func f(x) = sin(x) * sin(x) + b * sin(x) * cos(x) + cos(x) * cos(x);
draw Function { name = "gf"; f = "f"; xmin = -6.28; xmax = 6.28; grid = true; color = #3b82f6; thickness = 3 }
new UI { type = slider; label = "b"; variable = b; min = -4; max = 4; step = 0.1; default = 2 }
Function num(x, d) { if (x < 0) { return "−" + format(-x, d); } return format(x, d); }
Update {
  float D = b*b - 4;
  string r = "при D < 0 решений нет";
  if (abs(D) < 0.000001) {
    float t = -b/2;
    r = "D = 0: одно значение t = " + num(t,2) + ", поэтому x = arctg(t) + πk";
  }
  if (D > 0.000001) {
    float t1 = (-b - sqrt(D))/2; float t2 = (-b + sqrt(D))/2;
    r = "D > 0: два значения t ≈ " + num(t1,3) + " и " + num(t2,3) + ", для каждого x = arctg(t) + πk";
  }
  info = "При cos x = 0 левая часть равна 1, это не решения. Делим на cos²x, берём t = tg x: t² " + (b < 0 ? "− " + num(-b,1) : "+ " + num(b,1)) + "t + 1 = 0. " + r + ".";
}
]
