[
description = "{info}"
field width = 17; field height = 20;
camera type = fixed; drag smoothing = 0;
float a = 1; float n = 1; float h = 1;
string info = "";
func f(x) = exp(x);
 draw Function { name = "g0"; f = "f"; xmin = -12; xmax = 12; segments = 240; grid = true; color = #3b82f6; thickness = 3 }
Function p(x) {
  float term = 1; float sum = 1;
  repeat(n) { term = term*(x-a)/(i+1); sum = sum + term; }
  return exp(a)*sum;
}
 draw Function { name = "g1"; f = "p"; xmin = -12; xmax = 12; segments = 240; grid = false; color = #f59e0b; thickness = 3 }
new Point { name = "P"; pos = (2, 7.389); dynamic = false; collision = false; color = #f59e0b }
new Point { name = "Q"; pos = (2, 5.437); dynamic = false; collision = false; color = #22c55e }
new UI { type = slider; label = "центр a"; variable = a; min = -1; max = 1; step = 1; default = 1 }
new UI { type = slider; label = "степень n"; variable = n; min = 0; max = 4; step = 1; default = 1 }
new UI { type = slider; label = "шаг h = x−a"; variable = h; min = -1; max = 1; step = 0.5; default = 1 }
Function num(v, d) { if (v < 0) { return "−" + format(-v, d); } return format(v, d); }
Function term(v, d) { if (v < 0) { return " − " + format(-v, d); } return " + " + format(v, d); }
Update {

float x = a+h; P.pos.x = x; P.pos.y = f(x); Q.pos.x = x; Q.pos.y = p(x);
float E = abs(f(x)-p(x)); float M = exp(max(x,a)); float fact = 1;
repeat(n+1) { fact = fact*(i+1); }
float bound = M*pow(abs(h),n+1)/fact;
info = "Для eˣ центр a = " + num(a,0) + ", степень n = " + num(n,0) + ", шаг h = " + num(h,1) + ". Ошибка |eˣ − Pₙ(x)| ≈ " + num(E,4) + ", граница Лагранжа ≈ " + num(bound,4) + ".";

}
]
